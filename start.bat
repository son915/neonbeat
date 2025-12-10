@echo off
cd /d "%~dp0"
title Neon Beat Launcher

echo [STEP 1] Starting Game Server (Port: 8080)...
:: Start the server in a new window using 'py'
start "GameServer" py -m http.server 8080

echo.
echo [WAIT] Waiting 5 seconds for server to load...
timeout /t 5 /nobreak >nul

echo.
echo [STEP 2] Connecting YouTube Bridge...
:: Start the bridge script
py bridge.py

pause