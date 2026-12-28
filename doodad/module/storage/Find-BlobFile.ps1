# The saved file for a name, ignoring capitals, or nothing. A temporary blob wins over a permanent one.
function Find-BlobFile([string]$Name) {
    Assert-BlobName $Name
    foreach ($part in 'temporary', 'blobs') {
        $file = Get-ChildItem -LiteralPath (Get-DoodadFolder $part) -Filter *.ps1 | Where-Object BaseName -eq $Name
        if ($file) { return $file | Select-Object -First 1 }
    }
}
