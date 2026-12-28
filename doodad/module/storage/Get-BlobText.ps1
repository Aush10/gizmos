# A blob's text, with this window's AV changes put in.
function Get-BlobText([string]$Name) {
    $file = Get-BlobFile $Name
    $text = Format-BlobText ([IO.File]::ReadAllText($file.FullName))
    $changes = $script:WindowChanges[$file.BaseName]
    if ($changes) {
        foreach ($variable in $changes.Keys) { $text = Set-VariableInText $text $variable $changes[$variable] }
    }
    $text
}
