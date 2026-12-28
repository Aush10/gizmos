# Temporary blobs last until the PC restarts: anything written before the last start is cleared.
function Remove-OldTemporaryBlobs {
    $started = [DateTime]::UtcNow - [TimeSpan]::FromMilliseconds([Environment]::TickCount64)
    Get-ChildItem -LiteralPath (Get-DoodadFolder temporary) -Filter *.ps1 |
        Where-Object LastWriteTimeUtc -lt $started |
        Remove-Item -Force -Confirm:$false -WhatIf:$false
}
