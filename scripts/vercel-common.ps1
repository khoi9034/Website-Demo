Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$script:RepositoryRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot "..")).TrimEnd("\", "/")
$script:CanonicalRemote = "https://github.com/khoi9034/Website-Demo.git"
$script:ExpectedVercelProjectName = "website-demo"
$script:ExpectedVercelProjectId = "prj_5DhfsjBymFU5o1KLNwdA5wvn2XA9"

function Get-NormalizedPath {
    param([Parameter(Mandatory)][string]$Path)

    return [IO.Path]::GetFullPath($Path).TrimEnd("\", "/")
}

function Invoke-NativeCommand {
    param(
        [Parameter(Mandatory)][string]$FilePath,
        [Parameter(Mandatory)][string[]]$Arguments,
        [switch]$Quiet,
        [switch]$AllowFailure,
        [switch]$SuppressErrorOutput,
        [switch]$MergeErrorOutput,
        [switch]$InheritVercelToken
    )

    $previousErrorActionPreference = $ErrorActionPreference
    $tokenWasTemporarilyRemoved = $false
    [string]$processToken = $null
    try {
        if (-not $InheritVercelToken -and (Test-Path Env:VERCEL_TOKEN)) {
            $processToken = $env:VERCEL_TOKEN
            Remove-Item Env:VERCEL_TOKEN
            $tokenWasTemporarilyRemoved = $true
        }

        # Windows PowerShell promotes native stderr to NativeCommandError when
        # ErrorActionPreference is Stop. Exit codes are the source of truth.
        $ErrorActionPreference = "Continue"
        if ($SuppressErrorOutput) {
            $lines = @(& $FilePath @Arguments 2>$null)
        }
        elseif ($MergeErrorOutput) {
            $lines = @(& $FilePath @Arguments 2>&1)
        }
        else {
            $lines = @(& $FilePath @Arguments)
        }
        $exitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $previousErrorActionPreference
        if ($tokenWasTemporarilyRemoved) {
            $env:VERCEL_TOKEN = $processToken
        }
        $processToken = $null
    }

    $text = (($lines | ForEach-Object { [string]$_ }) -join [Environment]::NewLine).Trim()

    if (-not $Quiet -and $text) {
        Write-Host $text
    }

    if ($exitCode -ne 0 -and -not $AllowFailure) {
        throw "$FilePath failed with exit code $exitCode."
    }

    return [pscustomobject]@{
        ExitCode = $exitCode
        Output   = $text
    }
}

function Invoke-Vercel {
    param(
        [Parameter(Mandatory)][string[]]$Arguments,
        [switch]$Quiet,
        [switch]$AllowFailure,
        [switch]$SuppressErrorOutput,
        [switch]$MergeErrorOutput,
        [switch]$Interactive
    )

    if ($Arguments | Where-Object { $_ -match "^(?:-t|--token)(?:=|$)" }) {
        throw "Vercel tokens must never be passed as command-line arguments."
    }

    $npxArguments = @("--yes", "vercel@latest") + $Arguments + @("--no-color")
    if ($Interactive) {
        $previousErrorActionPreference = $ErrorActionPreference
        try {
            $ErrorActionPreference = "Continue"
            & "npx.cmd" @npxArguments
            $exitCode = $LASTEXITCODE
        }
        finally {
            $ErrorActionPreference = $previousErrorActionPreference
        }
        if ($exitCode -ne 0 -and -not $AllowFailure) {
            throw "npx.cmd failed with exit code $exitCode."
        }
        return [pscustomobject]@{ ExitCode = $exitCode; Output = "" }
    }

    return Invoke-NativeCommand -FilePath "npx.cmd" -Arguments $npxArguments -Quiet:$Quiet `
        -AllowFailure:$AllowFailure -SuppressErrorOutput:$SuppressErrorOutput -MergeErrorOutput:$MergeErrorOutput `
        -InheritVercelToken
}

function Invoke-Git {
    param(
        [Parameter(Mandatory)][string[]]$Arguments,
        [switch]$Quiet,
        [switch]$AllowFailure
    )

    return Invoke-NativeCommand -FilePath "git.exe" -Arguments $Arguments -Quiet:$Quiet -AllowFailure:$AllowFailure
}

function Invoke-Npm {
    param([Parameter(Mandatory)][string[]]$Arguments)

    $null = Invoke-NativeCommand -FilePath "npm.cmd" -Arguments $Arguments
}

function Assert-RepositoryRoot {
    $current = Get-NormalizedPath -Path (Get-Location).Path
    if (-not [string]::Equals($current, $script:RepositoryRoot, [StringComparison]::OrdinalIgnoreCase)) {
        throw "Run this command from the website-demo repository root: $script:RepositoryRoot"
    }

    $gitRoot = (Invoke-Git -Arguments @("rev-parse", "--show-toplevel") -Quiet).Output
    if (-not [string]::Equals((Get-NormalizedPath -Path $gitRoot), $script:RepositoryRoot, [StringComparison]::OrdinalIgnoreCase)) {
        throw "The current Git repository is not the expected website-demo checkout."
    }

    $remote = (Invoke-Git -Arguments @("remote", "get-url", "origin") -Quiet).Output
    if ($remote -ne $script:CanonicalRemote) {
        throw "origin must be $script:CanonicalRemote before any Vercel action."
    }

    $ignored = Invoke-Git -Arguments @("check-ignore", "-q", "--", ".vercel/project.json") -Quiet -AllowFailure
    if ($ignored.ExitCode -ne 0) {
        throw ".vercel is not ignored. Add it to .gitignore before continuing."
    }
}

function Get-VercelAccount {
    $result = Invoke-Vercel -Arguments @("whoami") -Quiet -AllowFailure -SuppressErrorOutput
    if ($result.ExitCode -ne 0 -or [string]::IsNullOrWhiteSpace($result.Output)) {
        return $null
    }

    return $result.Output.Trim()
}

function Invoke-WithVercelAuthentication {
    param([Parameter(Mandatory)][scriptblock]$Action)

    $account = Get-VercelAccount
    if ($account) {
        Write-Host "Authenticated Vercel account: $account"
        & $Action $account
        return
    }

    # A stale inherited token can override a valid browser session. Removing it
    # here affects only this PowerShell process and its children.
    Remove-Item Env:VERCEL_TOKEN -ErrorAction SilentlyContinue

    Write-Host ""
    Write-Host "Vercel authentication is required."
    Write-Host "1. Browser login - recommended"
    Write-Host "2. Paste a Vercel access token for this process only"
    Write-Host "3. Cancel"
    $choice = Read-Host "Choose 1, 2, or 3"

    if ($choice -eq "1") {
        $null = Invoke-Vercel -Arguments @("login") -Interactive
        $account = Get-VercelAccount
        if (-not $account) {
            throw "Vercel browser login could not be verified."
        }

        Write-Host "Authenticated Vercel account: $account"
        & $Action $account
        return
    }

    if ($choice -ne "2") {
        throw "Vercel authentication was cancelled."
    }

    [Security.SecureString]$secureToken = $null
    [IntPtr]$bstr = [IntPtr]::Zero
    [string]$plainToken = $null

    try {
        $secureToken = Read-Host "Paste Vercel access token" -AsSecureString
        $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureToken)
        $plainToken = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)

        if ([string]::IsNullOrWhiteSpace($plainToken)) {
            throw "The access token was empty."
        }

        $env:VERCEL_TOKEN = $plainToken
        $account = Get-VercelAccount
        if (-not $account) {
            throw "Vercel token authentication failed."
        }

        Write-Host "Authenticated Vercel account: $account"
        & $Action $account
    }
    finally {
        Remove-Item Env:VERCEL_TOKEN -ErrorAction SilentlyContinue
        $plainToken = $null

        if ($bstr -ne [IntPtr]::Zero) {
            [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
            $bstr = [IntPtr]::Zero
        }

        if ($null -ne $secureToken) {
            $secureToken.Dispose()
        }
        $secureToken = $null
    }
}

function ConvertFrom-VercelJson {
    param(
        [Parameter(Mandatory)][string]$Json,
        [Parameter(Mandatory)][string]$Description
    )

    try {
        return $Json | ConvertFrom-Json
    }
    catch {
        throw "Vercel returned invalid JSON while reading $Description."
    }
}

function Get-PropertyValue {
    param(
        [AllowNull()][object]$InputObject,
        [Parameter(Mandatory)][string]$Name
    )

    if ($null -eq $InputObject) {
        return $null
    }

    $property = $InputObject.PSObject.Properties[$Name]
    if ($null -eq $property) {
        return $null
    }

    return $property.Value
}

function Resolve-VercelProject {
    param([Parameter(Mandatory)][string]$Account)

    $candidateScopes = New-Object Collections.Generic.List[string]
    $candidateScopes.Add($Account)

    $teamsResult = Invoke-Vercel -Arguments @("teams", "list", "--json") -Quiet -AllowFailure -SuppressErrorOutput
    if ($teamsResult.ExitCode -eq 0 -and $teamsResult.Output) {
        $teams = ConvertFrom-VercelJson -Json $teamsResult.Output -Description "account scopes"
        foreach ($team in @($teams.teams)) {
            if ($team.slug) {
                $candidateScopes.Add([string]$team.slug)
            }
        }
    }

    foreach ($scope in @($candidateScopes | Select-Object -Unique)) {
        $listResult = Invoke-Vercel -Arguments @(
            "project", "list",
            "--filter", $script:ExpectedVercelProjectName,
            "--limit", "100",
            "--json",
            "--scope", $scope
        ) -Quiet -AllowFailure -SuppressErrorOutput

        if ($listResult.ExitCode -ne 0 -or -not $listResult.Output) {
            continue
        }

        $projectList = ConvertFrom-VercelJson -Json $listResult.Output -Description "projects in scope $scope"
        $project = @($projectList.projects | Where-Object { $_.id -eq $script:ExpectedVercelProjectId }) | Select-Object -First 1
        if (-not $project) {
            continue
        }

        if ($project.name -ne $script:ExpectedVercelProjectName) {
            throw "The exact Vercel project ID exists under an unexpected project name."
        }

        $resolvedScope = if ($projectList.contextName) { [string]$projectList.contextName } else { $scope }
        return [pscustomobject]@{
            Scope               = $resolvedScope
            ProjectId           = [string]$project.id
            ProjectName         = [string]$project.name
            LatestProductionUrl = [string](Get-PropertyValue -InputObject $project -Name "latestProductionUrl")
        }
    }

    throw "The authenticated account cannot find the existing website-demo project with ID $script:ExpectedVercelProjectId. No project was created."
}

function Get-VerifiedVercelLink {
    param([switch]$AllowMissing)

    $linkPath = Join-Path $script:RepositoryRoot ".vercel\project.json"
    if (-not (Test-Path -LiteralPath $linkPath -PathType Leaf)) {
        if ($AllowMissing) {
            return $null
        }
        throw "This checkout is not linked. Run npm run vercel:setup first."
    }

    try {
        $link = Get-Content -LiteralPath $linkPath -Raw | ConvertFrom-Json
    }
    catch {
        throw ".vercel/project.json is not valid JSON. Refusing to continue."
    }

    if ($link.projectId -ne $script:ExpectedVercelProjectId) {
        throw "This checkout is linked to project ID '$($link.projectId)', not the required project. Refusing to relink or deploy."
    }
    if ($link.projectName -ne $script:ExpectedVercelProjectName) {
        throw "This checkout is linked to project '$($link.projectName)', not website-demo. Refusing to continue."
    }

    return $link
}

function Assert-VercelProjectSettings {
    param([Parameter(Mandatory)][string]$Scope)

    $result = Invoke-Vercel -Arguments @(
        "project", "inspect", $script:ExpectedVercelProjectName,
        "--yes",
        "--scope", $Scope
    ) -Quiet -MergeErrorOutput

    $id = [regex]::Escape($script:ExpectedVercelProjectId)
    $name = [regex]::Escape($script:ExpectedVercelProjectName)
    if ($result.Output -notmatch "(?im)^\s*ID\s+$id\s*$" -or
        $result.Output -notmatch "(?im)^\s*Name\s+$name\s*$" -or
        $result.Output -notmatch "(?im)^\s*Root Directory\s+\.\s*$" -or
        $result.Output -notmatch "(?im)^\s*Framework Preset\s+Next\.js\s*$") {
        throw "The existing Vercel project does not report the expected ID, name, repository root, and Next.js framework."
    }
}

function ConvertTo-VercelUrl {
    param([AllowNull()][string]$Value)

    if ([string]::IsNullOrWhiteSpace($Value)) {
        return $null
    }

    $candidate = $Value.Trim().TrimEnd("/")
    if ($candidate -notmatch "^[a-z][a-z0-9+.-]*://") {
        $candidate = "https://$candidate"
    }

    $uri = $null
    if (-not [Uri]::TryCreate($candidate, [UriKind]::Absolute, [ref]$uri) -or
        $uri.Scheme -ne "https" -or
        $uri.UserInfo -or
        $uri.Query -or
        $uri.Fragment -or
        ($uri.AbsolutePath -and $uri.AbsolutePath -ne "/")) {
        throw "Vercel returned an unsafe or invalid public URL."
    }

    return $uri.GetLeftPart([UriPartial]::Authority)
}

function Get-DeploymentUrlFromOutput {
    param([Parameter(Mandatory)][string]$Output)

    $matches = [regex]::Matches(
        $Output,
        "(?i)(?:https://)?[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.vercel\.app"
    )
    if ($matches.Count -eq 0) {
        throw "Vercel did not return a deployment URL."
    }

    return ConvertTo-VercelUrl -Value $matches[$matches.Count - 1].Value
}

function Get-GitSha {
    return (Invoke-Git -Arguments @("rev-parse", "HEAD") -Quiet).Output.Trim()
}

function Get-DemoRouteCount {
    $manifestPath = Join-Path $script:RepositoryRoot ".next\prerender-manifest.json"
    if (-not (Test-Path -LiteralPath $manifestPath -PathType Leaf)) {
        throw "The Next.js prerender manifest is missing after the release build."
    }

    $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
    return @(
        $manifest.routes.PSObject.Properties.Name |
            Where-Object { $_ -match "^/demo/[^/\[\]]+$" }
    ).Count
}

function Show-VercelBuildLogs {
    param(
        [Parameter(Mandatory)][string]$DeploymentUrl,
        [Parameter(Mandatory)][string]$Scope
    )

    Write-Host ""
    Write-Host "Vercel build logs:"
    $null = Invoke-Vercel -Arguments @(
        "inspect", $DeploymentUrl,
        "--logs",
        "--scope", $Scope
    ) -AllowFailure
}

function Wait-VercelDeployment {
    param(
        [Parameter(Mandatory)][string]$DeploymentUrl,
        [Parameter(Mandatory)][string]$Scope
    )

    $inspection = Invoke-Vercel -Arguments @(
        "inspect", $DeploymentUrl,
        "--wait",
        "--timeout", "10m",
        "--json",
        "--scope", $Scope
    ) -Quiet -AllowFailure

    if ($inspection.ExitCode -ne 0) {
        Show-VercelBuildLogs -DeploymentUrl $DeploymentUrl -Scope $Scope
        throw "Vercel could not complete the deployment."
    }

    $details = ConvertFrom-VercelJson -Json $inspection.Output -Description "deployment status"
    if ($details.readyState -ne "READY") {
        Show-VercelBuildLogs -DeploymentUrl $DeploymentUrl -Scope $Scope
        throw "Vercel deployment finished with status '$($details.readyState)'."
    }

    return $details
}

function Get-HttpStatusCode {
    param([Parameter(Mandatory)][string]$Url)

    try {
        $response = Invoke-WebRequest -Uri $Url -Method Get -UseBasicParsing -MaximumRedirection 5 `
            -TimeoutSec 30 -Headers @{ "User-Agent" = "website-demo-deployment-smoke-test" }
        return [int]$response.StatusCode
    }
    catch {
        if ($_.Exception.Response) {
            return [int]$_.Exception.Response.StatusCode
        }
        throw
    }
}

function Invoke-ProductionSmokeTests {
    param([Parameter(Mandatory)][string]$ProductionUrl)

    $baseUrl = ConvertTo-VercelUrl -Value $ProductionUrl
    $paths = @(
        "/",
        "/demo/lotus-table",
        "/demo/concord-auto-lab",
        "/demo/luna-nail-studio",
        "/demo/piedmont-home-services",
        "/demo/cabarrus-style-house",
        "/demo/queen-city-tax-advisory",
        "/demo/sun-sing-express",
        "/demo/not-just-franks",
        "/demo/s-and-i-ice-cream",
        "/demo/troutmans-bar-b-q",
        "/demo/avenues-restaurant",
        "/demo/odalys-panaderia-pasteleria",
        "/demo/tacos-dona-felix",
        "/demo/taqueria-el-gavilan-df",
        "/demo/picos-tacos",
        "/demo/uptown-grill-food-truck",
        "/demo/el-nito-auto-repair",
        "/demo/fno-race-cars-powder-coating",
        "/demo/brother-auto-repair",
        "/demo/quiceaneras-dresses",
        "/demo/nine80-hair-studio",
        "/demo/la-palma-supermarket",
        "/demo/the-beauty-depot",
        "/demo/b-and-k-beauty-5465"
    )

    foreach ($path in $paths) {
        $status = Get-HttpStatusCode -Url "$baseUrl$path"
        if ($status -ne 200) {
            throw "Production smoke test failed for $path with HTTP $status."
        }
        Write-Host "HTTP 200  $path"
    }

    $missingPath = "/demo/vercel-smoke-test-missing-route"
    $missingStatus = Get-HttpStatusCode -Url "$baseUrl$missingPath"
    if ($missingStatus -ne 404) {
        throw "Production not-found smoke test returned HTTP $missingStatus instead of 404."
    }
    Write-Host "HTTP 404  $missingPath"
}

function Write-DeploymentReceipt {
    param(
        [Parameter(Mandatory)][string]$Environment,
        [Parameter(Mandatory)][string]$DeploymentUrl,
        [Parameter(Mandatory)][string]$Status,
        [Parameter(Mandatory)][string]$GitSha,
        [Parameter(Mandatory)][int]$DemoRouteCount,
        [AllowNull()][string]$ProductionUrl
    )

    Write-Host ""
    Write-Host "Deployment receipt"
    Write-Host "Environment:    $Environment"
    Write-Host "Project:        $script:ExpectedVercelProjectName"
    Write-Host "Project ID:     $script:ExpectedVercelProjectId"
    Write-Host "Deployment URL: $DeploymentUrl"
    if ($ProductionUrl) {
        Write-Host "Production URL: $ProductionUrl"
    }
    Write-Host "Status:         $Status"
    Write-Host "Git SHA:        $GitSha"
    Write-Host "Demo routes:    $DemoRouteCount"
}
