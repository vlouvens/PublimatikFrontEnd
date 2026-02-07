# Script PowerShell pour démarrer Prisma Studio
Write-Host "🚀 Démarrage de Prisma Studio..." -ForegroundColor Green

# Aller dans le répertoire du projet
Set-Location "c:\Users\ADMIN\Downloads\Publimatik\FrontEnd\Publimatik-frontEnd"

# Démarrer Prisma Studio
Write-Host "📊 Lancement de l'interface..." -ForegroundColor Yellow
npx prisma studio

# Maintenir la fenêtre ouverte
Write-Host "✅ Prisma Studio est maintenant actif!" -ForegroundColor Green
Write-Host "🌐 Accédez à http://localhost:5555 dans votre navigateur" -ForegroundColor Cyan
Read-Host "Appuyez sur Entrée pour fermer"
