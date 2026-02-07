@echo off
echo Building Publimatik Frontend...
echo.

echo Step 1: Installing dependencies...
call npm install
if errorlevel 1 (
    echo Error installing dependencies
    pause
    exit /b 1
)

echo.
echo Step 2: Generating Prisma client...
call npx prisma generate
if errorlevel 1 (
    echo Error generating Prisma client
    pause
    exit /b 1
)

echo.
echo Step 3: Building Next.js application...
call npm run build
if errorlevel 1 (
    echo Error building application
    pause
    exit /b 1
)

echo.
echo Build completed successfully!
echo You can now run the application with: npm start
pause
