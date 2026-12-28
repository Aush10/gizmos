# doodad list: every blob, how long it lasts, and its first line.
function Get-BlobList {
    foreach ($part in 'temporary', 'blobs') {
        foreach ($file in Get-ChildItem -LiteralPath (Get-DoodadFolder $part) -Filter *.ps1) {
            [pscustomobject]@{
                Name     = $file.BaseName
                Saved    = $part -eq 'blobs' ? 'for good' : 'until the PC restarts'
                StartsAs = @(Get-Content -LiteralPath $file.FullName -TotalCount 1)[0]
            }
        }
    }
}
