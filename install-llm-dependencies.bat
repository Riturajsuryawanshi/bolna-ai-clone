@echo off
echo Installing LLM Settings dependencies...

cd bolna\frontend
echo Installing frontend dependencies...
npm install @radix-ui/react-slider@^1.1.2
echo Frontend dependencies installed.

cd ..\backend
echo Installing backend dependencies...
npm install
echo Backend dependencies installed.

echo.
echo LLM Settings dependencies installed successfully!
echo.
echo To start the application:
echo 1. Backend: cd bolna\backend && npm run dev
echo 2. Frontend: cd bolna\frontend && npm start
echo.
pause