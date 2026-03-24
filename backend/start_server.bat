@echo off
title EduAI Backend Setup
color 0A
echo ============================================
echo   EduAI -- Backend Setup ^& Startup
echo ============================================
echo.

cd /d "%~dp0"

echo [1/4] Checking Python...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python not found. Install from https://python.org
    pause
    exit /b 1
)
echo       Python OK

echo.
echo [2/4] Installing dependencies...
pip install -r requirements.txt --quiet
if %errorlevel% neq 0 (
    echo ERROR: pip install failed. Check your internet connection.
    pause
    exit /b 1
)
echo       Dependencies installed OK

echo.
echo [3/4] Generating training data ^& training ML models...
python generate_data.py
python train_models.py
if %errorlevel% neq 0 (
    echo WARNING: Model training failed. The server will still run in fallback mode.
)
echo       Models ready

echo.
echo [4/4] Starting FastAPI server on http://localhost:8080
echo       API Docs: http://localhost:8080/docs
echo       Press Ctrl+C to stop the server
echo.
echo ============================================
echo   Open index.html in your browser now!
echo   The frontend will auto-connect to this server.
echo ============================================
echo.

uvicorn main:app --reload --port 8080 --host 0.0.0.0
