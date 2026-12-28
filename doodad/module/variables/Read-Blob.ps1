# PowerShell's own reading of a blob: its structure, and any mistakes.
function Read-Blob([string]$Text) {
    $words = $null
    $mistakes = $null
    $tree = [System.Management.Automation.Language.Parser]::ParseInput($Text, [ref]$words, [ref]$mistakes)
    [pscustomobject]@{ Tree = $tree; Mistakes = $mistakes }
}
