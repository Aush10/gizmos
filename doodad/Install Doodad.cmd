@echo off
rem Double-click to install Doodad for PowerShell 7.
where pwsh >nul 2>nul
if errorlevel 1 (
  echo Doodad needs PowerShell 7. Install it from the Microsoft Store or with: winget install Microsoft.PowerShell
) else (
  pwsh -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-doodad.ps1"
)
pause
