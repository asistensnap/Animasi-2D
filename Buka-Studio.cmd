@echo off
setlocal
pushd "%~dp0"
call npm.cmd run studio
if errorlevel 1 pause
popd
