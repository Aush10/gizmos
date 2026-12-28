# Turns text that is too long for a blob into a program file of its own.
function Save-Program([string]$Name, [string]$Text) {
    $path = Join-Path (Get-DoodadFolder programs) "$Name.ps1"
    if ((Test-Path -LiteralPath $path) -and -not (Read-YesNo "There is already a program called $Name. Replace it?")) {
        return Write-Host 'Nothing was saved.'
    }
    Save-BlobFile $path $Text
    Remove-Item -LiteralPath (Get-DraftPath $Name) -Force -Confirm:$false -ErrorAction Ignore
    Write-Host "Made a program. To run it: & '$($path -replace "'", "''")'"
}
