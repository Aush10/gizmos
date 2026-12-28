# Where blobs live: Documents\Doodad, or the folder named in DOODAD_HOME.
function Get-DoodadFolder([ValidateSet('blobs', 'temporary', 'drafts', 'programs')][string]$Part) {
    $base = $env:DOODAD_HOME
    if (-not $base) { $base = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Doodad' }
    $folder = Join-Path $base $Part
    [IO.Directory]::CreateDirectory($folder).FullName
}
