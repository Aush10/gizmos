# Where blobs live: Documents\Doodad, or the folder named in DOODAD_HOME.
# DoNotVerify: without it, a missing Documents folder comes back as no path at all.
function Get-DoodadFolder([ValidateSet('blobs', 'temporary', 'drafts', 'programs')][string]$Part) {
    $base = $env:DOODAD_HOME
    if (-not $base) { $base = Join-Path ([Environment]::GetFolderPath('MyDocuments', 'DoNotVerify')) 'Doodad' }
    $folder = Join-Path $base $Part
    [IO.Directory]::CreateDirectory($folder).FullName
}
