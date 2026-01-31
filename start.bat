@echo off
echo ========================================
echo    AI Content Generator
echo ========================================

echo.


start "install Backend Server" cmd /k "cd /d %~dp0backend & call npm install & call npm audit fix & call npm audit fix --force & echo Starting backend server... & call npm run dev"




start "install Frontend Server" cmd /k "cd /d %~dp0frontend & call npm install & call npm audit fix & call npm audit fix --force & echo Starting frontend server... & call npm run dev"



echo ========================================
echo Sunucular baslatildi!
echo Backend: http://localhost:5001
echo Frontend: http://localhost:5173
echo ========================================

echo.
echo  http://localhost:5173 
pause