# Turns a typed "doodad << name", "doodad >> name" or "doodad run name" into what the prompt should hold instead.
# Returns nothing for any other line. Run says whether to press Enter on the result.
function Convert-ArrowLine([string]$Line) {
    if ($Line -notmatch '^\s*doodad\s*(?<arrow><<|>>|run\s)\s*(?:<(?<name>[\p{L}\p{N}_-]+)>|(?<name>[\p{L}\p{N}_-]+))?(?<rest>.*)$') { return }
    $arrow, $name, $rest = $Matches.arrow, $Matches.name, "$($Matches.rest)".TrimEnd()
    if (-not $name -and $arrow -notmatch 'run') { return [pscustomobject]@{ Text = "doodad list$rest"; Run = $true } }

    if (-not $name) { return }

    $file = try { Remove-OldTemporaryBlobs; Find-BlobFile $name } catch { $null }
    if (-not $file) { return [pscustomobject]@{ Text = "doodad show $name$rest"; Run = $true } }
    if ($arrow -ne '<<') { return [pscustomobject]@{ Text = ". (doodad code $name)$rest"; Run = $true } }
    if ($rest) { return [pscustomobject]@{ Text = "doodad show $name$rest"; Run = $true } }
    [pscustomobject]@{ Text = Get-BlobText $name; Run = $false }
}
