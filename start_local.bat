@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo  SalmonAnalysis3 本地预览
echo  地址: http://127.0.0.1:8080/index.html
echo  关闭本窗口即可停止服务
echo ============================================
netstat -ano | findstr ":8080 " >nul
if not errorlevel 1 (
    echo [错误] 端口 8080 已被占用，请先关闭占用该端口的程序。
    pause
    exit /b 1
)
start "" cmd /c "timeout /t 1 >nul & start http://127.0.0.1:8080/index.html"
python -m http.server 8080 --bind 127.0.0.1
echo.
echo 服务已停止。
pause