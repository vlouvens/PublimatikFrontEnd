# PowerShell script pour fixer toutes les pages admin en supprimant les ModernAdminLayout redondants

Write-Host "Fixing admin pages - removing redundant ModernAdminLayout..." -ForegroundColor Green

# Liste des pages admin à fixer
$pages = @(
    "app\admin\navigation\page.tsx",
    "app\admin\website\page.tsx",
    "app\admin\pages\page.tsx",
    "app\admin\themes\page.tsx"
)

foreach ($page in $pages) {
    if (Test-Path $page) {
        Write-Host "Fixing $page..." -ForegroundColor Yellow
        
        # Lire le contenu du fichier
        $content = Get-Content $page -Raw
        
        # Supprimer l'import ModernAdminLayout
        $content = $content -replace "import \{ ModernAdminLayout \} from '@\/components\/admin\/modern-admin-layout'\r?\n", ""
        
        # Remplacer les balises
        $content = $content -replace "<ModernAdminLayout>", '<div className="space-y-8">'
        $content = $content -replace "</ModernAdminLayout>", "</div>"
        
        # Écrire le contenu modifié
        Set-Content -Path $page -Value $content
        
        Write-Host "Fixed $page" -ForegroundColor Green
    } else {
        Write-Host "File not found: $page" -ForegroundColor Red
    }
}

Write-Host "All admin pages fixed!" -ForegroundColor Green
