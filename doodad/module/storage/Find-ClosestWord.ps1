# The word that needs the fewest letter changes to match, if it is close enough to be a typo.
function Find-ClosestWord([string]$Word, [string[]]$Choices) {
    $best = $null
    $bestDistance = [Math]::Max(2, [int]($Word.Length / 3)) + 1
    foreach ($choice in $Choices | Where-Object { $_ }) {
        $distance = Measure-LetterChanges $Word.ToLowerInvariant() $choice.ToLowerInvariant()
        if ($distance -lt $bestDistance -and $distance -lt $choice.Length) { $best = $choice; $bestDistance = $distance }
    }
    $best
}

function Measure-LetterChanges([string]$From, [string]$To) {
    $row = 0..$To.Length
    for ($i = 1; $i -le $From.Length; $i++) {
        $diagonal = $row[0]
        $row[0] = $i
        for ($j = 1; $j -le $To.Length; $j++) {
            $swap = $diagonal + [int]($From[$i - 1] -cne $To[$j - 1])
            $diagonal = $row[$j]
            $row[$j] = [Math]::Min($swap, [Math]::Min($row[$j], $row[$j - 1]) + 1)
        }
    }
    $row[$To.Length]
}
