#requires -Version 7.0
# Copies Doodad into your PowerShell folder and adds one line to your profile so every new window has it.
# Run it again to update. Your saved blobs live elsewhere and are never touched.
$ErrorActionPreference = 'Stop'
. $PSScriptRoot/installer/profile-line.ps1

$target = Get-DoodadInstallFolder
if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Recurse -Force }
New-Item -ItemType Directory -Path (Split-Path $target) -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $PSScriptRoot module) -Destination $target -Recurse
# Windows marks downloaded files, and PowerShell then refuses to load them. You chose to install these.
if ($IsWindows) { Get-ChildItem -LiteralPath $target -Recurse -File | Unblock-File }

Remove-ProfileLine
Add-ProfileLine

$policy = Get-ExecutionPolicy -List | Where-Object { $_.Scope -ne 'Process' -and $_.ExecutionPolicy -ne 'Undefined' } | Select-Object -First 1
if ($policy.ExecutionPolicy -in 'Restricted', 'AllSigned') {
    Write-Warning "This PC's PowerShell is set to '$($policy.ExecutionPolicy)', which stops Doodad from loading. To allow scripts made on this PC: Set-ExecutionPolicy RemoteSigned -Scope CurrentUser"
}
Write-Host "Doodad is installed. Open a new PowerShell 7 window and type: doodad"
