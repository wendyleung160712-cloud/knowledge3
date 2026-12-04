@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动知识小径
echo 打开: http://127.0.0.1:8088/
echo.
call npm run dev
pause
