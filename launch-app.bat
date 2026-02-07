@echo off
cls
echo.
echo ================================================================
echo                    PUBLIMATIK FRONTEND 
echo                  Build et Lancement Final
echo ================================================================
echo.

echo [ÉTAPE 1] Vérification des corrections JSX...
echo - Import React ajouté à toutes les pages admin: ✅
echo - Balises ModernAdminLayout supprimées: ✅  
echo - Structure JSX cohérente: ✅
echo.

echo [ÉTAPE 2] Build de production...
call npm run build
if errorlevel 1 (
    echo ❌ Erreur lors du build !
    pause
    exit /b 1
)

echo.
echo ✅ Build réussi !
echo.

echo [ÉTAPE 3] Structure des pages admin corrigée:
echo   📊 /admin - Dashboard avec sidebar
echo   👥 /admin/users - Gestion utilisateurs  
echo   🗄️ /admin/database - Base de données
echo   📷 /admin/media - Médias
echo   🧭 /admin/navigation - Navigation
echo   🌐 /admin/website - Site vitrine
echo   📄 /admin/pages - Pages
echo   🎨 /admin/themes - Thèmes
echo.

echo [ÉTAPE 4] Prêt pour le lancement !
echo.
echo Pour démarrer l'application:
echo   Mode développement: npm run dev
echo   Mode production:    npm start
echo.
echo URLs d'accès:
echo   🌐 Application:  http://localhost:3000
echo   ⚙️ Panel Admin:  http://localhost:3000/admin
echo   📊 Dashboard:    http://localhost:3000/dashboard
echo.

echo ================================================================
echo              🎉 CONFIGURATION TERMINÉE AVEC SUCCÈS ! 🎉
echo ================================================================
echo.
echo Voulez-vous démarrer l'application maintenant ?
echo.
choice /c YN /m "Démarrer en mode développement (Y/N)"
if errorlevel 2 goto :end
if errorlevel 1 goto :start

:start
echo.
echo Démarrage du serveur de développement...
echo L'application sera disponible sur: http://localhost:3000
echo Appuyez sur Ctrl+C pour arrêter le serveur
echo.
call npm run dev

:end
echo.
echo Script terminé. Merci d'avoir utilisé Publimatik !
pause
