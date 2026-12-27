@echo off
rem Double-click to open the hoozits admin menu.
cd /d "%~dp0"
node src\bin\admin.ts
if errorlevel 1 echo Hoozits needs Node.js 22.18 or newer: https://nodejs.org
pause
