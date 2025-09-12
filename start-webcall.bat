@echo off
echo Starting Bolna Web Call Feature...

echo Installing backend dependencies...
cd backend
call npm install

echo Starting backend server...
start "Backend" cmd /k "npm run dev"

echo Starting frontend...
cd ../frontend
start "Frontend" cmd /k "npm start"

echo.
echo Web Call feature is starting...
echo Backend: http://localhost:5001
echo Frontend: http://localhost:3000
echo.
echo Click "Web Call" button on any agent to test!
pause