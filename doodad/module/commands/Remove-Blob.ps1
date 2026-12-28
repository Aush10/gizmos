# doodad remove: deletes a blob after asking.
function Remove-Blob([string]$Name, [switch]$Force) {
    $file = Get-BlobFile $Name
    if (-not $Force -and -not (Read-YesNo "Delete $($file.BaseName) for good?")) { return Write-Host 'Kept.' }
    Remove-Item -LiteralPath $file.FullName -Force -Confirm:$false
    $script:WindowChanges.Remove($file.BaseName)
    Write-Host "$($file.BaseName) is deleted."
}

function Read-YesNo([string]$Question) { (Read-Host "$Question (y/n)") -match '^\s*y' }
