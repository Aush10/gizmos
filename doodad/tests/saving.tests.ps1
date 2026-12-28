Check 'a saved blob comes back exactly' {
    doodad M hello "Write-Output 'hi'`r`nWrite-Output 'é'" | Out-Null
    Same (doodad show hello) "Write-Output 'hi'`nWrite-Output 'é'"
}
Check 'a blob can be given in curly brackets' {
    doodad M block { Get-Date } | Out-Null
    Same (doodad show block) 'Get-Date'
}
Check 'names ignore capitals' { Same (doodad SHOW HeLLo) (doodad show hello) }
Check 'an unknown name suggests the closest one' {
    Fails { doodad show helo } "no blob called 'helo'. Did you mean 'hello'?"
}
Check 'names that could leave the folder are refused' {
    Fails { doodad M '../evil' 'x' } 'letters, numbers'
    Fails { doodad show '../evil' } 'letters, numbers'
    Fails { doodad M 'con' 'x' } 'Windows keeps'
    Same (Test-Path (Join-Path $env:DOODAD_HOME '../evil.ps1')) $false
}
Check 'an empty blob is refused' { Fails { doodad M empty '   ' } 'empty' }
Check 'exactly 3,000 characters is allowed' {
    doodad M big ('#' + 'x' * 2999) | Out-Null
    Same (doodad show big).Length 3000
}
Check 'a temporary blob is listed as temporary and survives a new window' {
    doodad M scratch '1' -Temporary | Out-Null
    Import-Module $PSScriptRoot/../module/Doodad.psd1 -Force
    Same (doodad list | Where-Object Name -eq scratch).Saved 'until the PC restarts'
}
Check 'a temporary blob from before the last restart is gone, a permanent one stays' {
    $boot = [DateTime]::UtcNow - [TimeSpan]::FromMilliseconds([Environment]::TickCount64)
    foreach ($f in Get-ChildItem $env:DOODAD_HOME -Recurse -Filter *.ps1) { $f.LastWriteTimeUtc = $boot.AddHours(-1) }
    Fails { doodad show scratch } "no blob called 'scratch'"
    Same (doodad show block) 'Get-Date'
}
Check 'remove needs a yes, and -Force skips the question' {
    doodad remove block -Force | Out-Null
    Fails { doodad show block } 'no blob called'
}
Check 'an unknown command says where to look' { Fails { doodad frob x } 'doodad help' }
Check 'a missing name is explained' { Fails { doodad show } 'Which blob' }
Check 'a mistake is pointed out when saving' {
    $said = doodad M broken "if (1) {`n  'x'" 6>&1 | Out-String
    if ($said -notlike '*line 1*') { throw "said <$said>" }
}
