@echo off
title ChemLab Launcher

echo ========================================
echo         CHEMLAB STARTUP
echo ========================================

echo Starting FastAPI Backend...
start "ChemLab Backend" cmd /k "cd /d D:\CHEMLAB\backend && .venv\Scripts\activate.bat && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

timeout /t 3 /nobreak >nul

echo Starting Expo Frontend...
start "ChemLab Frontend" cmd /k "cd /d D:\CHEMLAB && npx expo start --clear"

echo ========================================
echo Backend and Frontend Started!
echo ========================================

pause