@echo off
setlocal
title Moc Shop - Localhost
cd /d "%~dp0"
if not exist "localhost.js" (
  echo Vui long giai nen toan bo tep ZIP truoc khi chay.
  pause
  exit /b 1
)
set "runtime=node.exe"
if exist "runtime\node.exe" set "runtime=%~dp0runtime\node.exe"
"%runtime%" -e "require('node:sqlite')" >nul 2>&1
if errorlevel 1 (
  echo Thieu Node.js 24. Hay dung goi moc-windows-x64 hoac cai Node.js 24 LTS tu https://nodejs.org
  pause
  exit /b 1
)
"%runtime%" localhost.js %*
if errorlevel 1 (
  echo Vui long gui dong loi ben tren de duoc ho tro. Khong gui mat khau.
  pause
  exit /b 1
)
