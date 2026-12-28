# Reads what follows "doodad AV name": port=80, port = 80, or just port to take $port from the shell.
function Read-Assignments([object[]]$Words) {
    for ($i = 0; $i -lt $Words.Count; $i++) {
        $word = "$($Words[$i])"
        if ($word -match '^\$?((?:env:)?\w+)=(.*)$' -and ($Matches[2] -or $i + 1 -ge $Words.Count)) {
            [pscustomobject]@{ Name = $Matches[1]; Typed = $Matches[2]; FromShell = $false }
        }
        elseif ($i + 2 -lt $Words.Count -and "$($Words[$i + 1])" -eq '=') {
            [pscustomobject]@{ Name = $word.TrimStart('$'); Typed = "$($Words[$i + 2])"; FromShell = $false }
            $i += 2
        }
        elseif ($word -match '^(?:env:)?[\p{L}_]\w*$' -and ($i -eq 0 -or "$($Words[$i - 1])" -notmatch '=')) {
            [pscustomobject]@{ Name = $word; Typed = $null; FromShell = $true }
        }
        else {
            throw "Doodad can't tell what '$word' belongs to. Put quotes around values with spaces: 'folder=C:\My Files'. " +
            "For a list, set it in your shell first, then give just its name."
        }
    }
}
