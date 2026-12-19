$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$projectName = Split-Path -Leaf $projectRoot
$archiveName = '{0}-{1}.zip' -f $projectName, (Get-Date -Format 'yyyyMMdd-HHmmss-fff')
$archivePath = Join-Path $projectRoot $archiveName
$temporaryName = '.project-export-' + [Guid]::NewGuid().ToString('N')
$temporaryZipPath = Join-Path $projectRoot ($temporaryName + '.tmp')

# Keep working-tree source and resources, even when Git ignores them.
$excludedPaths = @(
    'target', 'extension/xmp-wasm/target', 'extension/chromium/build',
    'extension/chromium/resources/gallery-xmp.wasm', 'tools',
    '.cache', 'cache', 'data', 'download', '.codex-yt-dlp-temp',
    'extension/cache', 'extension/coverage',
    '.agents', '.codex', 'notes', 'handoff.md', 'AGENTS.md',
    'dist', 'edition.example.yaml'
)

function Get-ProjectArchiveFiles($directory, [string]$prefix) {
    foreach ($entry in $directory.EnumerateFileSystemInfos()) {
        $relativePath = $prefix + $entry.Name
        if ($relativePath -in $excludedPaths -or
            ($prefix -eq '' -and $entry.Name -match '\.lang(?:\.|$)') -or
            $entry.Name -match '^yt-dlp-gui\.yaml(?:\.|$)' -or
            $relativePath -like 'extension/qa-output*' -or
            $entry.Attributes.HasFlag([IO.FileAttributes]::ReparsePoint) -or
            $entry.Name -in @('.git', 'node_modules', '.vite', '.svelte-kit',
                'Thumbs.db', 'Desktop.ini', '.DS_Store') -or
            $entry.Name -match '^\.env(?:\.|$)' -or
            $entry.Extension -in @('.zip', '.exe', '.pdb', '.tmp', '.log', '.bak', '.orig', '.rej') -or
            $entry.Name.EndsWith('~') -or
            $entry.Name -like '.project-export-*') {
            continue
        }

        if ($entry -is [IO.DirectoryInfo]) {
            Get-ProjectArchiveFiles $entry ($relativePath + '/')
        } else {
            $relativePath
        }
    }
}

try {
    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $compressionLevel = [IO.Compression.CompressionLevel]::Optimal
    if ([Enum]::IsDefined([IO.Compression.CompressionLevel], 'SmallestSize')) {
        $compressionLevel = [IO.Compression.CompressionLevel]::SmallestSize
    }

    Write-Host 'Collecting project files...'
    $files = @(Get-ProjectArchiveFiles ([IO.DirectoryInfo]$projectRoot) '')
    Write-Host "Compressing $($files.Count) files ($compressionLevel)..."
    $archive = [IO.Compression.ZipFile]::Open($temporaryZipPath, [IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($file in $files) {
            $sourcePath = Join-Path $projectRoot $file
            $null = [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $sourcePath, $file, $compressionLevel)
        }
    } finally {
        $archive.Dispose()
    }

    [IO.File]::Move($temporaryZipPath, $archivePath)
    $archiveBytes = (Get-Item -LiteralPath $archivePath).Length
    Write-Host "ZIP created ($archiveBytes bytes): $archivePath"
} catch {
    [Console]::Error.WriteLine($_.Exception.Message)
    exit 1
} finally {
    Remove-Item -LiteralPath $temporaryZipPath -ErrorAction SilentlyContinue
}
