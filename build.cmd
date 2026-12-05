@echo off
setlocal EnableExtensions DisableDelayedExpansion
pushd "%~dp0" || exit /b 1

echo 1^) run dev
echo 2^) run dev-host
echo 3^) build release
set "build_choice=%~1"
if not defined build_choice set /p "build_choice=Select [1]: "
if not defined build_choice set "build_choice=1"

setlocal EnableDelayedExpansion
if "!build_choice!"=="1" goto dev
if "!build_choice!"=="2" goto dev_host
if "!build_choice!"=="3" goto release
echo Invalid option. Enter 1, 2, or 3.
goto failed

:dev
call :refresh_source_timestamps || goto failed
cargo run
goto complete

:dev_host
call :refresh_source_timestamps || goto failed
cargo run --no-default-features --target-dir target/host
goto complete

:release
where node >nul 2>&1 || (echo Node.js is required to build the extension. & goto failed)
set "YT_DLP_GUI_RELEASE_REVISION=%~2"
set "release_date="
for /f "delims=" %%D in ('node extension\scripts\release-version.mjs') do set "release_date=%%D"
if not defined release_date goto failed
set "YT_DLP_GUI_BUILD_DATE=!release_date!"
echo Release date: !YT_DLP_GUI_BUILD_DATE!
node extension\scripts\build-chromium.mjs || goto failed
call :refresh_source_timestamps || goto failed
cargo build --release --locked --target-dir target || goto failed
cargo build --release --locked --no-default-features --target-dir target/host || goto failed
if not exist dist mkdir dist
if not exist dist\NUL goto failed
node extension\scripts\package-chromium.mjs dist\extension.zip "!YT_DLP_GUI_BUILD_DATE!" "!YT_DLP_GUI_RELEASE_REVISION!" || goto failed
copy /y "target\release\yt-dlp-gui.exe" "dist\yt-dlp-gui.exe" >nul || goto failed
copy /y "target\host\release\yt-dlp-gui.exe" "dist\yt-dlp-host.exe" >nul || goto failed
echo Release artifacts: "%CD%\dist"
goto done

:complete
if errorlevel 1 goto failed
:done
popd
exit /b 0

:failed
echo Build workflow failed.
popd
exit /b 1

:refresh_source_timestamps
echo Refreshing src file timestamps...
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference = 'Stop'; $now = Get-Date; Get-ChildItem -LiteralPath '.\src' -Recurse -File | ForEach-Object { $_.LastWriteTime = $now }"
exit /b %errorlevel%
