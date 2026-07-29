[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

. (Join-Path $PSScriptRoot "vercel-common.ps1")

function Assert-Equal {
    param([string]$Actual, [string]$Expected)
    if ($Actual -ne $Expected) {
        throw "Expected '$Expected' but received '$Actual'."
    }
}

Assert-Equal (ConvertTo-VercelUrl "demo.example.com/") "https://demo.example.com"
Assert-Equal (Get-DeploymentUrlFromOutput '{"url":"website-demo-test.vercel.app"}') "https://website-demo-test.vercel.app"

$unsafeRejected = $false
try {
    $null = ConvertTo-VercelUrl "javascript:alert(1)"
}
catch {
    $unsafeRejected = $true
}
if (-not $unsafeRejected) {
    throw "Unsafe URL self-check failed."
}

$tokenArgumentRejected = $false
try {
    $null = Invoke-Vercel -Arguments @("whoami", "--token") -Quiet
}
catch {
    $tokenArgumentRejected = $true
}
if (-not $tokenArgumentRejected) {
    throw "Token argument self-check failed."
}

$env:VERCEL_TOKEN = "self-check"
try {
    $null = Invoke-NativeCommand -FilePath "powershell.exe" -Arguments @(
        "-NoProfile",
        "-Command",
        "if (Test-Path Env:VERCEL_TOKEN) { exit 1 }"
    ) -Quiet
    Assert-Equal $env:VERCEL_TOKEN "self-check"
}
finally {
    Remove-Item Env:VERCEL_TOKEN -ErrorAction SilentlyContinue
}

Write-Host "Vercel workflow self-check passed."
