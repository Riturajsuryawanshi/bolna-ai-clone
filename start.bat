@echo off
echo Starting Bolna Voice AI Platform...
echo.

echo Installing backend dependencies...
cd backend
call npm install

echo Installing frontend dependencies...
cd ..\frontend
call npm install

echo.
echo Starting servers...
echo Backend: http://localhost:5001
echo Frontend: http://localhost:3000
echo.

cd ..\backend
start "Backend Server" cmd /k "npm run dev"

timeout /t 3

cd ..\frontend
start "Frontend App" cmd /k "npm start"

echo Both servers are starting...
pause