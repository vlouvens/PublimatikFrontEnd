@echo off
echo 🚀 Démarrage de l'environnement de développement Publimatik
echo.

echo 📡 Démarrage du backend sur le port 5000...
start "Backend Test Server" cmd /k "node backend-test-server.js"

timeout /t 3 /nobreak >nul

echo 🌐 Démarrage du frontend Next.js...
start "Frontend Next.js" cmd /k "npm run dev"

timeout /t 3 /nobreak >nul

echo.
echo ✅ Environnement démarré !
echo.
echo 📋 Services disponibles :
echo    Backend API : http://localhost:5000
echo    Frontend    : http://localhost:3001 (ou 3000)
echo.
echo 🔑 Identifiants de test :
echo    Email    : user@test.com
echo    Password : password123
echo.
echo 📖 URL de connexion : http://localhost:3001/login
echo.
pause
