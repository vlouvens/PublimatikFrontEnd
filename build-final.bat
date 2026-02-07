@echo off
echo ============================================
echo    PUBLIMATIK - FRONTEND BUILD SCRIPT
echo ============================================
echo.

echo [1/4] Vérification des dépendances...
if not exist "node_modules" (
    echo Installation des dépendances...
    call npm install
    if errorlevel 1 (
        echo Erreur lors de l'installation des dépendances
        pause
        exit /b 1
    )
) else (
    echo Dépendances déjà installées.
)

echo.
echo [2/4] Génération du client Prisma...
call npx prisma generate
if errorlevel 1 (
    echo Erreur lors de la génération du client Prisma
    pause
    exit /b 1
)

echo.
echo [3/4] Build de l'application Next.js...
call npm run build
if errorlevel 1 (
    echo Erreur lors du build de l'application
    pause
    exit /b 1
)

echo.
echo [4/4] Application prête !
echo ============================================
echo        ✅ BUILD TERMINÉ AVEC SUCCÈS !
echo ============================================
echo.
echo Pages admin corrigées avec sidebar :
echo - /admin (Dashboard)
echo - /admin/users (Gestion des utilisateurs) 
echo - /admin/database (Base de données)
echo - /admin/media (Médias)
echo - /admin/navigation (Navigation)
echo - /admin/website (Site vitrine)
echo - /admin/pages (Pages)
echo - /admin/themes (Thèmes)
echo.
echo Pour démarrer l'application :
echo   Mode développement : npm run dev
echo   Mode production    : npm start
echo.
echo L'application sera disponible sur : http://localhost:3000
echo Le panel admin sera disponible sur : http://localhost:3000/admin
echo.
pause
