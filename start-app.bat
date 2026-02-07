@echo off
cls
echo.
echo ================================================================
echo                 PUBLIMATIK FRONTEND - LANCEUR
echo ================================================================
echo.

echo ✅ Vérifications préliminaires...
if exist "node_modules" (
    echo ✅ Dependencies installées
) else (
    echo ❌ Dependencies manquantes
    echo Installation des dependencies...
    call npm install
)

if exist ".next" (
    echo ✅ Build artifacts présents
) else (
    echo ❌ Build manquant
    echo Lancement du build...
    call npm run build
)

echo.
echo ================================================================
echo              🚀 LANCEMENT DE L'APPLICATION
echo ================================================================
echo.
echo L'application sera disponible sur:
echo   🌐 Application:  http://localhost:3000
echo   ⚙️ Panel Admin:  http://localhost:3000/admin
echo   📊 Dashboard:    http://localhost:3000/dashboard
echo.
echo Appuyez sur Ctrl+C pour arrêter le serveur
echo.

call npm run dev
