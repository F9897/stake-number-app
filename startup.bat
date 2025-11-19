@echo off
REM 启动桩号生成器服务器
REM 可以将此文件放入Windows启动文件夹实现开机自启动

REM 切换到脚本所在目录
cd /d "%~dp0"

REM 启动Node.js服务器
start "桩号生成器服务器" cmd /k "node server.js"

REM 5秒后自动关闭此窗口
timeout /t 5 /nobreak > nul
exit