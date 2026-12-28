#requires -Version 7.0
# Takes Doodad out of PowerShell. Your saved blobs stay in Documents\Doodad.
$ErrorActionPreference = 'Stop'
. $PSScriptRoot/installer/profile-line.ps1

Remove-ProfileLine
$target = Get-DoodadInstallFolder
if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Recurse -Force }
Write-Host 'Doodad is uninstalled. Your saved blobs are still in the Doodad folder in Documents.'
