#!/bin/bash
# Script pour fixer toutes les pages admin en supprimant les ModernAdminLayout redondants

echo "Fixing admin pages - removing redundant ModernAdminLayout..."

# Liste des pages admin à fixer
declare -a pages=(
    "app/admin/navigation/page.tsx"
    "app/admin/website/page.tsx" 
    "app/admin/pages/page.tsx"
    "app/admin/themes/page.tsx"
)

for page in "${pages[@]}"; do
    echo "Fixing $page..."
    
    # Supprimer l'import ModernAdminLayout
    sed -i "/import.*ModernAdminLayout.*from.*modern-admin-layout/d" "$page"
    
    # Remplacer <ModernAdminLayout> par <div className="space-y-8">
    sed -i 's/<ModernAdminLayout>/<div className="space-y-8">/g' "$page"
    
    # Remplacer </ModernAdminLayout> par </div>
    sed -i 's/<\/ModernAdminLayout>/<\/div>/g' "$page"
    
    # Ajuster l'indentation si nécessaire
    sed -i 's/^      <div className="space-y-8">$/    <div className="space-y-8">/g' "$page"
    
    echo "Fixed $page"
done

echo "All admin pages fixed!"
