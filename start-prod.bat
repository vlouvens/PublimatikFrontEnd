@echo off
echo Starting Publimatik Frontend in production mode...
echo.

echo Checking build directory...
if not exist ".next" (
    echo Build directory not found. Building application first...
    call .\build.bat
)

echo.
echo Starting production server...
echo The application will be available at: http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

call npm start
