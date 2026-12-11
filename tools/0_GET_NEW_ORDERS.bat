@echo off
REM Double-click this file to download new KidVerse orders to this folder.
cd /d "%~dp0"
set PY=C:\Users\anisk\Downloads\ComfyUI_windows_portable\python_embeded\python.exe
if not exist "%PY%" set PY=python
"%PY%" -m pip install --quiet boto3
"%PY%" get_orders.py
echo.
pause
