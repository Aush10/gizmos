Check 'run gives the output' {
    doodad M sum '$a = 2; $a + 3' | Out-Null
    Same (doodad run sum) 5
}
Check 'run sees your variables and keeps folder and environment changes' {
    doodad M go 'Set-Location $target; $env:DOODAD_TEST = "yes"' | Out-Null
    $target = [IO.Path]::GetTempPath(); $before = Get-Location
    try { doodad run go; Same (Get-Item .).FullName.TrimEnd('\/') (Get-Item $target).FullName.TrimEnd('\/'); Same $env:DOODAD_TEST 'yes' }
    finally { Set-Location $before; $env:DOODAD_TEST = $null }
}
Check 'new variables and functions stay in your shell' {
    doodad M makes '$made = 7; function Get-Made { "made $made" }' | Out-Null
    doodad run makes; Same (Get-Made) 'made 7'
    $made = $null; . (doodad code makes); Same $made 7
}
Check "a blob can't reach Doodad's own inner pieces" {
    doodad M peek 'Get-Command Save-BlobFile -ErrorAction Ignore; $MaxBlobLength' | Out-Null
    Same @(doodad run peek | Where-Object { $_ }).Count 0
    Same @(. (doodad code peek) | Where-Object { $_ }).Count 0
}
Check "a blob's own error comes through as it is" {
    doodad M bad 'throw "blob broke"' | Out-Null
    Fails { doodad run bad } 'blob broke'
}
Check 'run uses values changed with AV' {
    doodad AV sum a=10 | Out-Null
    Same (doodad run sum) 13
}
