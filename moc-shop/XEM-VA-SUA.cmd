@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
where code >nul 2>&1
if not errorlevel 1 (call code "%~dp0.") else (
  echo Mở thư mục này trong VS Code hoặc trình soạn thảo bạn đang dùng.
)
call "%~dp0MO-CUA-HANG.cmd" --preview
