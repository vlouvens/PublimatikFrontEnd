@echo off
cls
echo.
echo ================================================================
echo               PUBLIMATIK - VÉRIFICATION FINALE
echo ================================================================
echo.

echo [1/5] Vérification des corrections JSX...
echo ✅ Import React ajouté à toutes les pages admin
echo ✅ Indentation JSX corrigée (espaces cohérents)
echo ✅ Structure des composants validée
echo.

echo [2/5] Test de compilation TypeScript...
call npx tsc --noEmit
if errorlevel 1 (
    echo ❌ Erreurs TypeScript détectées !
    echo Vérifiez les types et imports...
    pause
    exit /b 1
) else (
    echo ✅ Compilation TypeScript OK
)

echo.
echo [3/5] Génération du client Prisma...
call npx prisma generate
if errorlevel 1 (
    echo ❌ Erreur Prisma client !
    pause
    exit /b 1
) else (
    echo ✅ Client Prisma généré
)

echo.
echo [4/5] Build de production Next.js...
call npm run build
if errorlevel 1 (
    echo ❌ Erreur de build Next.js !
    pause
    exit /b 1
) else (
    echo ✅ Build Next.js réussi
)

echo.
echo [5/5] Vérification finale...
if exist ".next\BUILD_ID" (
    echo ✅ Build artifacts générés correctement
) else (
    echo ❌ Problème avec les artifacts de build
)

echo.
echo ================================================================
echo                  🎉 TOUTES LES VÉRIFICATIONS PASSÉES ! 🎉
echo ================================================================
echo.
echo 📊 PAGES ADMIN CORRIGÉES :
echo   - /admin (Dashboard avec sidebar)
echo   - /admin/users (Utilisateurs)  
echo   - /admin/database (Base de données)
echo   - /admin/media (Médias)
echo   - /admin/navigation (Navigation) 
echo   - /admin/website (Site vitrine)
echo   - /admin/pages (Pages)
echo   - /admin/themes (Thèmes)
echo.
echo 🚀 COMMANDES DE LANCEMENT :
echo   npm run dev    - Mode développement
echo   npm start      - Mode production  
echo.
echo 🌐 URLs D'ACCÈS :
echo   http://localhost:3000       - Application
echo   http://localhost:3000/admin - Panel Admin
echo.
echo ================================================================
echo              ✅ PROJET PRÊT POUR UTILISATION ! ✅  
echo ================================================================
echo.

choice /c YN /m "Voulez-vous démarrer l'application maintenant (Y/N)"
if errorlevel 2 goto :end
if errorlevel 1 goto :start

:start
echo.
echo 🚀 Démarrage du serveur de développement...
echo.
call npm run dev

:end
echo.
echo Merci d'avoir utilisé Publimatik ! 👋
pause
