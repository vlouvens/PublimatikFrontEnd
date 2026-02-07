@echo off
echo Starting Publimatik Frontend in development mode...
echo.

echo Checking if dependencies are installed...
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
)

echo.
echo Starting development server...
echo The application will be available at: http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

call npm run dev
