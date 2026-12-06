@echo off
chcp 65001 >nul
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (
    python serve_local.py
) else (
    py serve_local.py
)
pause
