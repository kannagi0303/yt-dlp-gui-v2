param([switch]$Offline)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$target = Join-Path $root 'target/host'
$cargoArgs = @('build', '--release', '--locked', '--no-default-features', '--target-dir', $target)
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
    Copy-Item -LiteralPath (Join-Path $target 'release/yt-dlp-gui.exe') -Destination $artifact
    Get-Item -LiteralPath $artifact
} finally {
    Pop-Location
}
