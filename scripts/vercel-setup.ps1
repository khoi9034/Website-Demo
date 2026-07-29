[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

. (Join-Path $PSScriptRoot "vercel-common.ps1")

Assert-RepositoryRoot
$existingLink = Get-VerifiedVercelLink -AllowMissing

Invoke-WithVercelAuthentication {
    param($Account)

    $project = Resolve-VercelProject -Account $Account
    Write-Host "Verified existing Vercel project: $($project.ProjectName) ($($project.ProjectId))"
    Write-Host "Discovered scope: $($project.Scope)"

    if (-not $existingLink) {
        $envLocalPath = Join-Path $script:RepositoryRoot ".env.local"
        $envLocalExisted = Test-Path -LiteralPath $envLocalPath

        try {
            $null = Invoke-Vercel -Arguments @(
                "link",
                "--yes",
                "--project", $script:ExpectedVercelProjectId,
                "--scope", $project.Scope,
                "--cwd", $script:RepositoryRoot
            )
        }
        finally {
            if (-not $envLocalExisted -and (Test-Path -LiteralPath $envLocalPath)) {
                # Vercel may create an OIDC development file while linking. It is
                # not needed for this public demo app and must not linger.
                Remove-Item -LiteralPath $envLocalPath -Force
                Write-Host "Removed the link-generated .env.local without reading it."
            }
        }

        $existingLink = Get-VerifiedVercelLink
    }
    else {
        Write-Host "The checkout is already linked to the exact existing project."
    }

    Assert-VercelProjectSettings -Scope $project.Scope
    Write-Host "Verified Next.js framework and repository-root project settings."
    Write-Host "Setup complete. No Vercel project was created."
}
