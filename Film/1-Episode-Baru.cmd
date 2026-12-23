@echo off
setlocal
cd /d "%~dp0.." || exit /b 1
set "TEMP=%CD%\.runtime\tmp"
set "TMP=%TEMP%"
if not exist "%TEMP%" mkdir "%TEMP%"
title Episode baru
node Film\mesin\film.mjs baru --buka
if errorlevel 1 (
 echo.
 echo Belum berhasil. Baca pesan di atas.
 pause
 exit /b 1
)
