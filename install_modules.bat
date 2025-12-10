@echo off
echo ========================================
echo   Installing Required Python Modules
echo ========================================
echo.

cd /d "%~dp0"

echo [INFO] Installing pytchat...
python -m pip install pytchat
if errorlevel 1 (
    echo [ERROR] Failed to install pytchat
    pause
    exit /b 1
)

echo.
echo [INFO] Installing selenium...
python -m pip install selenium
if errorlevel 1 (
    echo [ERROR] Failed to install selenium
    pause
    exit /b 1
)

echo.
echo [INFO] Installing webdriver-manager...
python -m pip install webdriver-manager
if errorlevel 1 (
    echo [ERROR] Failed to install webdriver-manager
    pause
    exit /b 1
)

echo.
echo [OK] All modules installed successfully!
echo.
pause
