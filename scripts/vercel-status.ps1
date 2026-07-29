[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

. (Join-Path $PSScriptRoot "vercel-common.ps1")

Assert-RepositoryRoot
$link = Get-VerifiedVercelLink

Invoke-WithVercelAuthentication {
    param($Account)

    $project = Resolve-VercelProject -Account $Account
    Assert-VercelProjectSettings -Scope $project.Scope
    Write-Host ""
    Write-Host "Vercel project status"
    Write-Host "Project:          $($project.ProjectName)"
    Write-Host "Project ID:       $($project.ProjectId)"
    Write-Host "Scope:            $($project.Scope)"
    Write-Host "Linked org ID:    $($link.orgId)"

    $productionUrl = ConvertTo-VercelUrl -Value $project.LatestProductionUrl
    Write-Host "Production domain: $(if ($productionUrl) { $productionUrl } else { "none" })"

    $result = Invoke-Vercel -Arguments @(
        "list", $script:ExpectedVercelProjectName,
        "--limit", "20",
        "--json",
        "--scope", $project.Scope
    ) -Quiet
    $deploymentList = ConvertFrom-VercelJson -Json $result.Output -Description "recent deployments"
    $deployments = @($deploymentList.deployments)

    Write-Host ""
    Write-Host "Recent deployments"
    if ($deployments.Count -eq 0) {
        Write-Host "None"
    }
    else {
        foreach ($deployment in $deployments | Select-Object -First 10) {
            $target = if ($deployment.target -eq "production") { "production" } else { "preview" }
            $meta = Get-PropertyValue -InputObject $deployment -Name "meta"
            $commitSha = [string](Get-PropertyValue -InputObject $meta -Name "githubCommitSha")
            $shortSha = if ($commitSha) {
                $commitSha.Substring(0, [Math]::Min(7, $commitSha.Length))
            }
            else {
                "-"
            }
            $created = [DateTimeOffset]::FromUnixTimeMilliseconds([long]$deployment.createdAt).ToLocalTime().ToString("yyyy-MM-dd HH:mm")
            Write-Host ("{0,-10} {1,-10} {2}  {3}  https://{4}" -f $target, $deployment.state, $created, $shortSha, $deployment.url)
        }
    }

    $latestProduction = @($deployments | Where-Object { $_.target -eq "production" }) | Select-Object -First 1
    $latestPreview = @($deployments | Where-Object { $_.target -ne "production" }) | Select-Object -First 1
    Write-Host ""
    Write-Host "Latest production: $(if ($latestProduction) { "https://$($latestProduction.url)" } else { "none" })"
    Write-Host "Latest preview:    $(if ($latestPreview) { "https://$($latestPreview.url)" } else { "none" })"

    $gitSha = Get-GitSha
    $branch = (Invoke-Git -Arguments @("branch", "--show-current") -Quiet).Output.Trim()
    $null = Invoke-Git -Arguments @("fetch", "origin", "main", "--quiet") -Quiet
    $counts = (Invoke-Git -Arguments @("rev-list", "--left-right", "--count", "HEAD...origin/main") -Quiet).Output -split "\s+"
    $ahead = [int]$counts[0]
    $behind = [int]$counts[1]
    $matchesMain = $branch -eq "main" -and $ahead -eq 0 -and $behind -eq 0

    Write-Host ""
    Write-Host "Git SHA:          $gitSha"
    Write-Host "Branch:           $branch"
    Write-Host "Ahead/behind:     $ahead/$behind"
    Write-Host "Matches origin/main: $(if ($matchesMain) { "yes" } else { "no" })"
}
