@echo off
echo Nettoyage de l'indentation des pages admin...
echo.

rem Correction automatique de l'indentation JSX
echo Correction des indentations JSX...

rem Utilisation de PowerShell pour corriger l'indentation
powershell -Command "
$files = @(
    'app/admin/database/page.tsx',
    'app/admin/media/page.tsx', 
    'app/admin/navigation/page.tsx',
    'app/admin/pages/page.tsx',
    'app/admin/themes/page.tsx'
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host \"Processing $file...\"
        $content = Get-Content $file -Raw
        
        # Normaliser l'indentation JSX
        $content = $content -replace '^\s+<div', '      <div'
        $content = $content -replace '^\s+<h1', '        <h1'
        $content = $content -replace '^\s+<p', '        <p'
        
        Set-Content -Path $file -Value $content
        Write-Host \"Fixed $file\"
    }
}
"

echo.
echo Indentation corrigée pour toutes les pages admin !
echo.
echo Tentative de build...
call npm run build

if errorlevel 1 (
    echo.
    echo ❌ Erreurs de build persistantes. Vérification manuelle nécessaire.
) else (
    echo.
    echo ✅ Build réussi ! Pages admin corrigées.
)

pause
