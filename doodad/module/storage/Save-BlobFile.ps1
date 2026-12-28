# Writes the text beside the target first, so a crash can't leave half a blob.
function Save-BlobFile([string]$Path, [string]$Text) {
    $draft = "$Path.new"
    [IO.File]::WriteAllText($draft, $Text)
    [IO.File]::Move($draft, $Path, $true)
}

# One line ending everywhere, and no blank edges.
function Format-BlobText([string]$Text) { ($Text -replace "`r`n?", "`n").Trim() }
