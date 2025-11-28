@echo off
echo Starting Land Rental Application...
echo.

echo Checking if Node.js is installed...
node --version >nul 2>&1
if errorlevel 1 (
    echo Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Checking if MongoDB is running...
tasklist /fi "imagename eq mongod.exe" 2>NUL | find /I /N "mongod.exe" >nul
if errorlevel 1 (
    echo MongoDB is not running!
    echo Please start MongoDB manually or install MongoDB Compass
    echo MongoDB should be running on localhost:27017
    pause
    exit /b 1
)

echo.
echo Starting Backend Server...
cd "Backend"
start "Backend Server" cmd /c "npm start"

echo.
echo Waiting 3 seconds for backend to start...
timeout /t 3 >nul

echo.
echo Starting Frontend Development Server...
cd "..\frontend"
start "Frontend Server" cmd /c "npm run dev"

echo.
echo Both servers are starting up...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Press any key to close this window...
pause >nul
