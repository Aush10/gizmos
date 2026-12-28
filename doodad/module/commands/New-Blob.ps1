# doodad M: makes a blob from the text given, or opens a text editor to write one.
function New-Blob([string]$Name, [object[]]$Words, [switch]$Temporary, [switch]$Force) {
    if (-not $Name) { $Name = "$(Read-Host 'Name for the new blob')".Trim() }
    $existing = Find-BlobFile $Name
    if ($Words.Count -gt 1) { throw "Put the whole blob in curly brackets: doodad M $Name { your commands }" }

    if ($existing) { $Name = $existing.BaseName }
    if ($existing -and -not $Force) {
        $question = $Words ? "$Name already exists. Replace it?" : "$Name already exists. Open it to change it?"
        if (-not (Read-YesNo $question)) { return Write-Host 'Left as it was.' }
    }
    $text = $Words ? (Format-BlobText "$($Words[0])") : (Read-BlobFromEditor $Name $existing)
    if (-not $text) { throw "The blob is empty, so nothing was saved." }
    while ($text.Length -gt $script:MaxBlobLength) {
        Write-Host "This is $($text.Length) characters, and a blob stops at $script:MaxBlobLength."
        if (Read-YesNo 'Make it a full program instead?') { return Save-Program $Name $text }
        if ($Words) { throw "$Name is too long, so nothing was saved." }
        if (-not (Read-YesNo 'Open it again to shorten it?')) { return Write-Host "Not saved. 'doodad M $Name' picks up where you left off." }
        $text = Read-BlobFromEditor $Name $existing
        if (-not $text) { throw "The blob is empty, so nothing was saved." }
    }

    # An existing blob stays as lasting as it was, unless -Temporary asks for a temporary one.
    $path = if ($existing -and -not $Temporary) { $existing.FullName }
    else { Join-Path (Get-DoodadFolder ($Temporary ? 'temporary' : 'blobs')) "$Name.ps1" }
    Save-BlobFile $path $text
    $script:WindowChanges.Remove($Name)
    Remove-Item -LiteralPath (Get-DraftPath $Name) -Force -Confirm:$false -ErrorAction Ignore
    Write-Host "Saved $Name ($($text.Length) of $script:MaxBlobLength characters). At the prompt: doodad << $Name to see it, doodad >> $Name to run it."
    foreach ($mistake in (Read-Blob $text).Mistakes) {
        Write-Host "Check line $($mistake.Extent.StartLineNumber): $($mistake.Message)" -ForegroundColor Yellow
    }
}
