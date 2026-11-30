@echo off
setlocal DisableDelayedExpansion
set "export_shell=powershell.exe"
where.exe /q $PATH:pwsh.exe
if not errorlevel 1 set "export_shell=pwsh.exe"
"%export_shell%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\export-project-zip.ps1"
set "export_result=%ERRORLEVEL%"
if /i not "%~1"=="--no-pause" pause
exit /b %export_result%
