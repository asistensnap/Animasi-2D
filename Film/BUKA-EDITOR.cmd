@echo off
chcp 65001 >nul
title Editor Film Baget
cd /d "%~dp0.."
if not exist ".runtime\tmp" mkdir ".runtime\tmp"
set "TEMP=%CD%\.runtime\tmp"
set "TMP=%CD%\.runtime\tmp"
start "Mesin Editor Film" /min cmd /c "node Film\editor\server.mjs %* || pause"
