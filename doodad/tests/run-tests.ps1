# Runs every *.tests.ps1 file against a throwaway Doodad folder, never the real one.
. $PSScriptRoot/check.ps1
$env:DOODAD_HOME = Join-Path ([IO.Path]::GetTempPath()) "doodad-tests-$PID"
try {
    foreach ($file in Get-ChildItem $PSScriptRoot -Filter *.tests.ps1) {
        Write-Host $file.BaseName
        Remove-Item $env:DOODAD_HOME -Recurse -Force -ErrorAction Ignore
        Import-Module $PSScriptRoot/../module/Doodad.psd1 -Force
        . $file.FullName
    }
}
finally { Remove-Item $env:DOODAD_HOME -Recurse -Force -ErrorAction Ignore }
Write-Host "$passed passed, $failed failed"
exit [int]($failed -gt 0)
