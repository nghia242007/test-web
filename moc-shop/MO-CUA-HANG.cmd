@echo off
setlocal
chcp 65001 >nul
title Mộc - Cửa hàng
cd /d "%~dp0"
if not exist "localhost.js" (
  echo Vui lòng giải nén toàn bộ tệp ZIP trước khi chạy.
  pause
  exit /b 1
)
set "runtime=node.exe"
if exist "runtime\node.exe" set "runtime=%~dp0runtime\node.exe"
"%runtime%" -e "require('node:sqlite')" >nul 2>&1
if errorlevel 1 (
  echo Không tìm thấy Node.js hỗ trợ SQLite. Hãy dùng gói moc-windows-x64 hoặc cài Node.js 24 LTS từ https://nodejs.org
  pause
  exit /b 1
)
"%runtime%" localhost.js %*
if errorlevel 1 (
  echo Vui lòng gửi dòng lỗi bên trên để mình kiểm tra. Hãy che mật khẩu trước khi gửi.
  pause
  exit /b 1
)
