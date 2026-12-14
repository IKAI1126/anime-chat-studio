@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\.bin\tsx.cmd" (
  set "ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/"
  call npm.cmd ci --no-fund --no-audit
  if errorlevel 1 goto failure
)
node scripts/start.cjs %*
if not errorlevel 1 exit /b 0
:failure
echo Unable to start Anime Chat Studio. See the log above.
pause
exit /b 1
