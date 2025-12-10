@echo off
echo ========================================
echo   Environment Check Script
echo ========================================
echo.

cd /d "%~dp0"
echo [1] Current directory: %CD%
echo.

echo [2] Checking Python:
where python
if errorlevel 1 (
    echo   - Python not found!
) else (
    python --version
)
echo.

echo [3] Checking bridge.py file:
if exist "bridge.py" (
    echo   - bridge.py file exists
    dir bridge.py
) else (
    echo   - bridge.py file NOT FOUND!
)
echo.

echo [4] Files in current directory:
dir /b *.py *.bat *.ps1 2>nul
echo.

echo [5] Checking Python modules:
echo   - Testing pytchat...
python -c "import pytchat; print('  OK: pytchat')" 2>&1
if errorlevel 1 echo   ERROR: pytchat not installed
echo   - Testing selenium...
python -c "import selenium; print('  OK: selenium')" 2>&1
if errorlevel 1 echo   ERROR: selenium not installed
echo   - Testing webdriver_manager...
python -c "import webdriver_manager; print('  OK: webdriver_manager')" 2>&1
if errorlevel 1 echo   ERROR: webdriver_manager not installed
echo.

pause
