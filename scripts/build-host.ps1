param([switch]$Offline)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$target = Join-Path $root 'target'
$cargoArgs = @('build', '--release', '--locked', '--package', 'yt-dlp-host', '--bin', 'yt-dlp-host', '--target-dir', $target)
if ($Offline) {
    $cargoArgs += '--offline'
}

Push-Location -LiteralPath $root
try {
    & cargo @cargoArgs
    if ($LASTEXITCODE -ne 0) {
        throw "Native Host build failed with exit code $LASTEXITCODE."
    }
    $artifact = Join-Path $target 'release/yt-dlp-host.exe'
    Get-Item -LiteralPath $artifact
} finally {
    Pop-Location
}
