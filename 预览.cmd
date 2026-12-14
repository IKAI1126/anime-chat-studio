@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\.bin\remotion.cmd" (
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 goto failure
)
powershell.exe -NoProfile -Command "try { $page=Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:3000/Chat' -TimeoutSec 2; if ($page.Content -match 'Remotion Studio' -and $page.Content.Contains((Get-Item .).Name)) { exit 0 } } catch {} exit 1"
if not errorlevel 1 (
  start "" http://localhost:3000/Phone
  exit /b 0
)
call npm.cmd run preview
if not errorlevel 1 exit /b 0
:failure
echo Unable to open Remotion Studio. Check Node.js and the log above.
pause
exit /b 1
