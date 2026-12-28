# Opens a draft in a text editor and waits for the person to say they are finished.
function Read-BlobFromEditor([string]$Name, $Existing) {
    $draft = Get-DraftPath $Name
    if (-not (Test-Path -LiteralPath $draft)) {
        $start = $Existing ? [IO.File]::ReadAllText($Existing.FullName) : "# Variables go at the top, like: `$port = 8080`n`n"
        Save-BlobFile $draft $start
    }
    $editor = $env:EDITOR ? $env:EDITOR : ($IsWindows ? 'notepad.exe' : 'nano')
    if ($IsWindows) { Start-Process $editor -ArgumentList "`"$draft`"" } else { & $editor $draft | Out-Host }
    Read-Host "Write the blob in the editor and save it there, then press Enter here" | Out-Null
    $text = Format-BlobText ([IO.File]::ReadAllText($draft))
    # An untouched starting note is not a blob.
    if ($text -eq '# Variables go at the top, like: $port = 8080') { return '' }
    $text
}

function Get-DraftPath([string]$Name) { Join-Path (Get-DoodadFolder drafts) "$Name.ps1" }
