$blob = @'
# where to look
$port = 8080
$folder = 'C:\Temp'
$loud = $false
[int]$tries = 3
$env:MODE = "dev"
Get-Thing $port $folder $tries $region
$later = 5
foreach ($x in 1) { $x }
'@
function Fresh { doodad M ports $blob -Force | Out-Null }
function Text { doodad show ports }
function Holds($part) { if (-not (Text).Contains($part)) { throw "missing <$part> in:`n$(Text)" } }

Check 'VV lists the top variables, then the ones the shell must supply' {
    Fresh
    $region = 'east'
    $rows = doodad VV ports
    Same ($rows | ForEach-Object { "$($_.Variable)=$($_.Value)" }) @(
        '$port=8080', "`$folder='C:\Temp'", '$loud=$false', '$tries=3', '$env:MODE="dev"', "`$region='east'")
    Same $rows[-1].From 'your shell'
}
Check 'AV changes a number and leaves the rest alone' {
    Fresh; doodad AV ports port=80 | Out-Null
    Same (Text) ($blob -replace "`r" -replace '8080', '80')
}
Check 'AV without -Keep leaves the saved blob alone' {
    Import-Module $PSScriptRoot/../module/Doodad.psd1 -Force
    Holds '$port = 8080'
}
Check 'AV -Keep saves it' {
    doodad av ports port=81 -Keep | Out-Null
    Import-Module $PSScriptRoot/../module/Doodad.psd1 -Force
    Holds '$port = 81'
}
Check 'a value from the shell, with spaces and quotes, stays text' {
    Fresh; $where = "C:\Bob's Files; Remove-Item x"
    doodad AV ports folder=$where | Out-Null
    Holds "`$folder = 'C:\Bob''s Files; Remove-Item x'"
}
Check 'a curly quote cannot break out of the text' {
    doodad M quoted '$folder = "x"; $folder' | Out-Null
    $where = "a$([char]0x2019); 'pwned'"
    doodad AV quoted folder=$where | Out-Null
    Same (doodad run quoted) $where
}
Check 'a name alone takes the local variable of that name' {
    Fresh; $port = 9000; $loud = $true
    doodad AV ports port loud | Out-Null
    Holds '$port = 9000'; Holds '$loud = $true'
}
Check 'a local list works' {
    Fresh; $folder = 'a', 'b'
    doodad AV ports folder | Out-Null
    Holds "`$folder = @('a', 'b')"
}
Check 'numbers put into a text variable stay text' {
    Fresh; doodad AV ports folder=007 env:MODE=5 | Out-Null
    Holds "`$folder = '007'"; Holds "`$env:MODE = '5'"
}
Check 'typed variables, spaces around = and several at once' {
    Fresh; doodad AV ports tries = 5 port=1 | Out-Null
    Holds '[int]$tries = 5'; Holds '$port = 1'
}
Check 'a variable the blob takes from the shell can be pinned' {
    Fresh; doodad AV ports region=west | Out-Null
    Holds "`$region = 'west'"
    Same (doodad VV ports | Where-Object Variable -eq '$region').Value "'west'"
}
Check 'an unknown variable, a missing local and a loose word are explained' {
    Fresh
    Fails { doodad AV ports prot=1 } "has no `$prot. Did you mean `$port?"
    Fails { doodad AV ports tries } "your shell has no `$tries"
    Fails { doodad AV ports 'folder=C:\My' Files } 'quotes'
    Same (Text) ($blob -replace "`r")
}
