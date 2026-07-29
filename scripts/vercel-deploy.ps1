[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [ValidateSet("Preview", "Production")]
    [string]$Environment
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

. (Join-Path $PSScriptRoot "vercel-common.ps1")

function Get-MatchingProductionDeployment {
    param(
        [Parameter(Mandatory)][string]$Scope,
        [Parameter(Mandatory)][string]$GitSha
    )

    $result = Invoke-Vercel -Arguments @(
        "list", $script:ExpectedVercelProjectName,
        "--environment", "production",
        "--limit", "20",
        "--json",
        "--scope", $Scope
    ) -Quiet
    $list = ConvertFrom-VercelJson -Json $result.Output -Description "recent production deployments"

    foreach ($deployment in @($list.deployments)) {
        $meta = Get-PropertyValue -InputObject $deployment -Name "meta"
        $commitSha = Get-PropertyValue -InputObject $meta -Name "githubCommitSha"
        if ($commitSha -eq $GitSha) {
            return $deployment
        }
    }

    return $null
}

function Wait-ForMatchingProductionDeployment {
    param(
        [Parameter(Mandatory)][string]$Scope,
        [Parameter(Mandatory)][string]$GitSha,
        [int]$Attempts = 7,
        [int]$DelaySeconds = 5
    )

    for ($attempt = 1; $attempt -le $Attempts; $attempt++) {
        $deployment = Get-MatchingProductionDeployment -Scope $Scope -GitSha $GitSha
        if ($deployment) {
            return $deployment
        }

        if ($attempt -lt $Attempts) {
            Write-Host "Waiting for the Git-triggered production deployment ($attempt/$Attempts)..."
            Start-Sleep -Seconds $DelaySeconds
        }
    }

    return $null
}

function Assert-ProductionGitState {
    $workingTree = (Invoke-Git -Arguments @("status", "--porcelain", "--untracked-files=all") -Quiet).Output
    if ($workingTree) {
        throw "Production deployment requires a clean working tree. Commit or remove local changes first."
    }

    $branch = (Invoke-Git -Arguments @("branch", "--show-current") -Quiet).Output.Trim()
    if ($branch -ne "main") {
        throw "Production deployment is allowed only from the main branch."
    }

    $null = Invoke-Git -Arguments @(
        "fetch", "--quiet", "origin",
        "refs/heads/main:refs/remotes/origin/main"
    ) -Quiet
    $headSha = Get-GitSha
    $originMainSha = (Invoke-Git -Arguments @("rev-parse", "origin/main") -Quiet).Output.Trim()
    if ($headSha -ne $originMainSha) {
        throw "Production deployment requires HEAD to exactly match origin/main."
    }

    return $headSha
}

function Invoke-ReleaseGate {
    Write-Host ""
    Write-Host "Running the release gate..."
    Invoke-Npm -Arguments @("run", "demo:validate")
    Invoke-Npm -Arguments @("run", "lint")
    Invoke-Npm -Arguments @("run", "typecheck")
    Invoke-Npm -Arguments @("test")
    Invoke-Npm -Arguments @("run", "build")
}

Assert-RepositoryRoot
$null = Get-VerifiedVercelLink
$initialProductionSha = $null
if ($Environment -eq "Production") {
    $initialProductionSha = Assert-ProductionGitState
}

Invoke-WithVercelAuthentication {
    param($Account)

    $project = Resolve-VercelProject -Account $Account
    $null = Get-VerifiedVercelLink
    Assert-VercelProjectSettings -Scope $project.Scope
    Write-Host "Verified linked project: $($project.ProjectName) ($($project.ProjectId))"
    Write-Host "Discovered scope: $($project.Scope)"

    Invoke-ReleaseGate

    $gitSha = if ($Environment -eq "Production") {
        Assert-ProductionGitState
    }
    else {
        Get-GitSha
    }
    if ($Environment -eq "Production" -and $gitSha -ne $initialProductionSha) {
        throw "HEAD changed while the production release gate was running."
    }
    $demoRouteCount = Get-DemoRouteCount

    if ($Environment -eq "Production") {
        $existingDeployment = Wait-ForMatchingProductionDeployment -Scope $project.Scope -GitSha $gitSha

        if (-not $existingDeployment) {
            $confirmation = Read-Host "Deploy the linked website-demo project to PRODUCTION? [y/N]"
            if ($confirmation -notmatch "^(?i:y|yes)$") {
                throw "Production deployment was cancelled."
            }

            # Recheck after the prompt in case the Git-triggered deployment
            # appeared while the operator was confirming the fallback.
            $confirmedSha = Assert-ProductionGitState
            if ($confirmedSha -ne $gitSha) {
                throw "HEAD changed before the manual production fallback."
            }
            $existingDeployment = Get-MatchingProductionDeployment -Scope $project.Scope -GitSha $gitSha
        }

        if ($existingDeployment) {
            $deploymentUrl = ConvertTo-VercelUrl -Value $existingDeployment.url
            Write-Host ""
            Write-Host "A production deployment already exists for this commit (state: $($existingDeployment.state))."
            Write-Host "No duplicate manual production deployment will be created."
            $inspection = Wait-VercelDeployment -DeploymentUrl $deploymentUrl -Scope $project.Scope
            $project = Resolve-VercelProject -Account $Account
            $productionUrl = ConvertTo-VercelUrl -Value $project.LatestProductionUrl
            if (-not $productionUrl) {
                throw "Vercel did not report a stable production hostname."
            }

            Invoke-ProductionSmokeTests -ProductionUrl $productionUrl
            Write-DeploymentReceipt -Environment $Environment -DeploymentUrl $deploymentUrl `
                -ProductionUrl $productionUrl -Status $inspection.readyState -GitSha $gitSha `
                -DemoRouteCount $demoRouteCount
            return
        }
    }

    $deployArguments = @(
        "deploy",
        "--yes",
        "--json",
        "--project", $script:ExpectedVercelProjectId,
        "--scope", $project.Scope
    )
    if ($Environment -eq "Production") {
        $deployArguments += "--prod"
    }

    $deploymentUrl = $null
    $deployment = Invoke-Vercel -Arguments $deployArguments -Quiet -AllowFailure
    if ($deployment.Output) {
        try {
            $deploymentUrl = Get-DeploymentUrlFromOutput -Output $deployment.Output
        }
        catch {
            if ($deployment.ExitCode -eq 0) {
                throw
            }
        }
    }

    if ($deployment.ExitCode -ne 0) {
        if ($deploymentUrl) {
            Show-VercelBuildLogs -DeploymentUrl $deploymentUrl -Scope $project.Scope
        }
        throw "Vercel deployment failed."
    }
    if (-not $deploymentUrl) {
        throw "Vercel completed without returning a deployment URL."
    }

    $inspection = Wait-VercelDeployment -DeploymentUrl $deploymentUrl -Scope $project.Scope
    $productionUrl = $null

    if ($Environment -eq "Production") {
        $project = Resolve-VercelProject -Account $Account
        $productionUrl = ConvertTo-VercelUrl -Value $project.LatestProductionUrl
        if (-not $productionUrl) {
            throw "Vercel did not report a stable production hostname."
        }
        Invoke-ProductionSmokeTests -ProductionUrl $productionUrl
    }

    Write-DeploymentReceipt -Environment $Environment -DeploymentUrl $deploymentUrl `
        -ProductionUrl $productionUrl -Status $inspection.readyState -GitSha $gitSha `
        -DemoRouteCount $demoRouteCount
}
