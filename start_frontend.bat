@echo off
echo ============================================
echo  Voice-to-SQL Analytics Engine - Frontend
echo ============================================
cd /d "%~dp0frontend"
echo Installing Node packages...
npm install
echo.
echo Starting React app on http://localhost:3000
npm start
pause
