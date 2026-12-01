@echo off
echo ============================================
echo  Voice-to-SQL Analytics Engine - Backend
echo ============================================
cd /d "%~dp0backend"

REM Create venv if it doesn't exist
if not exist "venv\Scripts\activate.bat" (
    echo Creating Python virtual environment...
    python -m venv venv
)

REM Activate venv
call venv\Scripts\activate.bat

REM Install dependencies into venv
echo Installing Python dependencies...
pip install -r requirements.txt -q

echo.
echo Starting FastAPI server on http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo Press Ctrl+C to stop.
echo.
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
pause
