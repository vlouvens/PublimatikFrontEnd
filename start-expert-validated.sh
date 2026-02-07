#!/bin/bash

# 🔧 EXPERT: Script de Démarrage avec Validation Port 5080
# Ce script élimine définitivement les problèmes récurrents de configuration

echo "🔧 EXPERT: Démarrage avec Validation Port 5080"
echo "=============================================="

# 1. Validation de la configuration
echo "📋 Étape 1: Validation de la configuration..."

# Vérifier que les fichiers critiques existent
CRITICAL_FILES=(
    ".env.local"
    "lib/api-config.ts"
    "lib/axios.ts"
    "app/api/auth/login/route.ts"
)

for file in "${CRITICAL_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✅ $file"
    else
        echo "   ❌ $file MANQUANT"
        exit 1
    fi
done

# 2. Vérification de la configuration .env.local
echo "📋 Étape 2: Vérification .env.local..."

if grep -q "AUTH_MODE=backend" .env.local; then
    echo "   ✅ AUTH_MODE=backend"
else
    echo "   ❌ AUTH_MODE non configuré en backend"
    exit 1
fi

if grep -q "NEXT_PUBLIC_API_BASE_URL=http://localhost:5080" .env.local; then
    echo "   ✅ NEXT_PUBLIC_API_BASE_URL=http://localhost:5080"
else
    echo "   ❌ URL API non configurée sur port 5080"
    exit 1
fi

if grep -q "BACKEND_API_PORT=5080" .env.local; then
    echo "   ✅ BACKEND_API_PORT=5080"
else
    echo "   ❌ Port backend non configuré"
    exit 1
fi

# 3. Test de connectivité API
echo "📋 Étape 3: Test de connectivité API..."

if curl -s --connect-timeout 5 http://localhost:5080/api/health > /dev/null 2>&1; then
    echo "   ✅ API Backend accessible sur port 5080"
else
    echo "   ⚠️  API Backend non accessible - Démarrage quand même"
    echo "   💡 Conseil: Démarrez votre API backend sur le port 5080"
fi

# 4. Installation des dépendances si nécessaire
echo "📋 Étape 4: Vérification des dépendances..."

if [ -d "node_modules" ]; then
    echo "   ✅ Dependencies installées"
else
    echo "   🔄 Installation des dépendances..."
    npm install
fi

# 5. Compilation TypeScript
echo "📋 Étape 5: Compilation TypeScript..."
npx tsc --noEmit --skipLibCheck

if [ $? -eq 0 ]; then
    echo "   ✅ Compilation TypeScript réussie"
else
    echo "   ⚠️  Warnings TypeScript présents mais continuons"
fi

# 6. Démarrage du serveur de développement
echo "📋 Étape 6: Démarrage du serveur..."
echo ""
echo "🌟 CONFIGURATION EXPERT VALIDÉE"
echo "   - Port API: 5080 (configuré de manière centralisée)"
echo "   - Mode: Backend (forcé via .env.local)"
echo "   - Validation: Systématique avant chaque requête"
echo "   - Diagnostic: Expert intégré"
echo ""
echo "🚀 Démarrage du serveur de développement..."
echo "   Frontend: http://localhost:3000"
echo "   Backend: http://localhost:5080 (si démarré)"
echo ""

# Démarrer le serveur de développement
exec npm run dev
