#!/usr/bin/env node

/**
 * 🔧 EXPERT: Diagnostic Avancé de Redirection
 * Outil de diagnostic professionnel pour identifier et corriger les problèmes de redirection
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔧 EXPERT: Diagnostic Avancé de Redirection Dashboard');
console.log('=' .repeat(70));

// 1. Vérification de la structure des fichiers critiques
console.log('\n📁 1. ANALYSE DE LA STRUCTURE DES FICHIERS');
console.log('-'.repeat(50));

const criticalFiles = [
  'components/auth/modern-login-form.tsx',
  'components/auth/modern-register-form.tsx',
  'middleware.ts',
  'app/api/auth/login/route.ts',
  '.env.local'
];

criticalFiles.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`   ${exists ? '✅' : '❌'} ${file}`);
});

// 2. Analyse du middleware
console.log('\n🛡️ 2. ANALYSE DU MIDDLEWARE');
console.log('-'.repeat(50));

const middlewareContent = fs.readFileSync('middleware.ts', 'utf8');

// Vérifier les routes protégées
const protectedRoutesMatch = middlewareContent.match(/PROTECTED_ROUTES\s*=\s*\[([\s\S]*?)\]/);
if (protectedRoutesMatch) {
  console.log('   ✅ PROTECTED_ROUTES trouvé');
  const routes = protectedRoutesMatch[1].split(',').map(r => r.trim().replace(/['"]/g, ''));
  console.log('   📋 Routes protégées:', routes);
  
  if (routes.some(r => r.includes('/dashboard'))) {
    console.log('   ✅ /dashboard est bien protégé');
  } else {
    console.log('   ❌ /dashboard n\'est PAS dans les routes protégées');
  }
} else {
  console.log('   ❌ PROTECTED_ROUTES non trouvé dans le middleware');
}

// Vérifier la fonction isAuthenticated
if (middlewareContent.includes('function isAuthenticated')) {
  console.log('   ✅ Fonction isAuthenticated trouvée');
  
  // Vérifier les champs JWT requis
  if (middlewareContent.includes('payload.sub') && 
      middlewareContent.includes('payload.exp') && 
      middlewareContent.includes('payload.iat')) {
    console.log('   ✅ Validation JWT complète (sub, exp, iat)');
  } else {
    console.log('   ⚠️ Validation JWT incomplète');
  }
} else {
  console.log('   ❌ Fonction isAuthenticated non trouvée');
}

// 3. Analyse de l'API de connexion
console.log('\n🔐 3. ANALYSE DE L\'API DE CONNEXION');
console.log('-'.repeat(50));

const loginApiContent = fs.readFileSync('app/api/auth/login/route.ts', 'utf8');

// Vérifier la création des cookies
if (loginApiContent.includes('response.cookies.set')) {
  console.log('   ✅ Création de cookies trouvée');
  
  // Vérifier les paramètres des cookies
  if (loginApiContent.includes('httpOnly: false')) {
    console.log('   ✅ Cookie access_token accessible côté client');
  } else {
    console.log('   ❌ Cookie access_token peut être httpOnly (problème potentiel)');
  }
  
  if (loginApiContent.includes('sameSite: \'lax\'')) {
    console.log('   ✅ SameSite configuré');
  } else {
    console.log('   ⚠️ SameSite non configuré');
  }
} else {
  console.log('   ❌ Création de cookies non trouvée');
}

// Vérifier la structure du JWT
if (loginApiContent.includes('jwt.sign')) {
  console.log('   ✅ Création JWT trouvée');
  
  // Vérifier les champs obligatoires
  const requiredFields = ['sub', 'iat', 'exp'];
  const missingFields = requiredFields.filter(field => !loginApiContent.includes(`${field}:`));
  
  if (missingFields.length === 0) {
    console.log('   ✅ Tous les champs JWT requis présents');
  } else {
    console.log(`   ❌ Champs JWT manquants: ${missingFields.join(', ')}`);
  }
} else {
  console.log('   ❌ Création JWT non trouvée');
}

// 4. Analyse des formulaires de connexion
console.log('\n📝 4. ANALYSE DES FORMULAIRES');
console.log('-'.repeat(50));

const loginFormContent = fs.readFileSync('components/auth/modern-login-form.tsx', 'utf8');

// Vérifier la logique de redirection
if (loginFormContent.includes('window.location.href = \'/dashboard\'')) {
  console.log('   ✅ Redirection trouvée dans le formulaire de connexion');
  
  // Vérifier le délai
  const timeoutMatch = loginFormContent.match(/setTimeout\(\s*\(\)\s*=>\s*{[\s\S]*?},\s*(\d+)\)/);
  if (timeoutMatch) {
    const delay = timeoutMatch[1];
    console.log(`   📋 Délai de redirection: ${delay}ms`);
    if (parseInt(delay) >= 750) {
      console.log('   ✅ Délai suffisant pour les cookies');
    } else {
      console.log('   ⚠️ Délai peut être insuffisant');
    }
  }
} else {
  console.log('   ❌ Redirection non trouvée dans le formulaire');
}

// Vérifier la gestion des erreurs
if (loginFormContent.includes('response.data.success')) {
  console.log('   ✅ Vérification du succès trouvée');
} else {
  console.log('   ❌ Vérification du succès manquante');
}

// 5. Test de l'environnement
console.log('\n🌐 5. ANALYSE DE L\'ENVIRONNEMENT');
console.log('-'.repeat(50));

const envContent = fs.readFileSync('.env.local', 'utf8');
const envLines = envContent.split('\n').filter(line => line.trim() && !line.startsWith('#'));

const authMode = envLines.find(line => line.startsWith('AUTH_MODE='))?.split('=')[1];
console.log(`   📋 AUTH_MODE: ${authMode || 'non défini'}`);

const apiUrl = envLines.find(line => line.startsWith('NEXT_PUBLIC_API_BASE_URL='))?.split('=')[1];
console.log(`   📋 API URL: ${apiUrl || 'non défini'}`);

// 6. Recommandations d'expert
console.log('\n💡 6. RECOMMANDATIONS D\'EXPERT');
console.log('-'.repeat(50));

const issues = [];
const recommendations = [];

// Analyser les problèmes potentiels
if (!middlewareContent.includes('payload.sub') || !middlewareContent.includes('payload.exp')) {
  issues.push('Validation JWT incomplète dans le middleware');
  recommendations.push('Ajouter la validation complète des champs JWT (sub, exp, iat)');
}

if (!loginApiContent.includes('httpOnly: false')) {
  issues.push('Cookie access_token potentiellement inaccessible côté client');
  recommendations.push('S\'assurer que access_token a httpOnly: false');
}

if (!loginFormContent.includes('setTimeout')) {
  issues.push('Pas de délai pour la redirection');
  recommendations.push('Ajouter un délai avant redirection pour permettre la définition des cookies');
}

if (authMode !== 'backend') {
  issues.push('Mode d\'authentification non optimal');
  recommendations.push('Configurer AUTH_MODE=backend dans .env.local');
}

// Afficher les problèmes
if (issues.length > 0) {
  console.log('\n   ❌ PROBLÈMES IDENTIFIÉS:');
  issues.forEach((issue, index) => {
    console.log(`      ${index + 1}. ${issue}`);
  });
  
  console.log('\n   🔧 ACTIONS CORRECTIVES:');
  recommendations.forEach((rec, index) => {
    console.log(`      ${index + 1}. ${rec}`);
  });
} else {
  console.log('   ✅ Aucun problème majeur détecté dans la configuration');
}

// 7. Script de correction automatique
console.log('\n🛠️ 7. GÉNÉRATION DU SCRIPT DE CORRECTION');
console.log('-'.repeat(50));

const fixScript = `#!/bin/bash

# 🔧 EXPERT: Script de Correction Automatique de la Redirection

echo "🔧 CORRECTION AUTOMATIQUE DE LA REDIRECTION"
echo "==========================================="

# 1. Vérifier que le serveur est démarré
if ! curl -s http://localhost:3001 > /dev/null; then
    echo "❌ Serveur non accessible sur localhost:3001"
    echo "💡 Démarrez avec: npm run dev"
    exit 1
fi

echo "✅ Serveur accessible"

# 2. Test de l'API d'authentification
echo "🔍 Test de l'API d'authentification..."
AUTH_RESPONSE=$(curl -s -w "%{http_code}" -X POST http://localhost:3001/api/auth/login \\
    -H "Content-Type: application/json" \\
    -d '{"email":"admin@publimatik.com","password":"admin123"}')

HTTP_CODE=\${AUTH_RESPONSE: -3}
RESPONSE_BODY=\${AUTH_RESPONSE%???}

if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ API d'authentification fonctionne"
    echo "📋 Réponse: $RESPONSE_BODY" | head -c 100
else
    echo "❌ API d'authentification échoue (code: $HTTP_CODE)"
    echo "📋 Réponse: $RESPONSE_BODY"
fi

# 3. Test du middleware
echo "🛡️ Test du middleware..."
MIDDLEWARE_RESPONSE=$(curl -s -w "%{http_code}" -I http://localhost:3001/dashboard)
MIDDLEWARE_CODE=\${MIDDLEWARE_RESPONSE: -3}

if [ "$MIDDLEWARE_CODE" = "200" ]; then
    echo "✅ Middleware autorise l'accès au dashboard"
elif [ "$MIDDLEWARE_CODE" = "302" ] || [ "$MIDDLEWARE_CODE" = "307" ]; then
    echo "⚠️ Middleware redirige (normal si non authentifié)"
else
    echo "❌ Middleware bloque l'accès (code: $MIDDLEWARE_CODE)"
fi

echo ""
echo "🎯 SOLUTION RECOMMANDÉE:"
echo "1. Ouvrir: http://localhost:3001/login"
echo "2. Se connecter avec: admin@publimatik.com / admin123"
echo "3. Observer les logs dans la console (F12)"
echo "4. Vérifier la redirection automatique vers /dashboard"
echo ""
echo "🔧 En cas d'échec, exécuter dans la console du navigateur:"
echo "   setTimeout(() => window.location.href = '/dashboard', 1000)"
`;

fs.writeFileSync('fix-redirection-expert.sh', fixScript);
fs.chmodSync('fix-redirection-expert.sh', '755');

console.log('   ✅ Script de correction créé: fix-redirection-expert.sh');

console.log('\n🎯 RÉSUMÉ EXPERT');
console.log('='.repeat(70));
console.log('📊 Diagnostic terminé - Consultez les recommandations ci-dessus');
console.log('🚀 Exécutez: ./fix-redirection-expert.sh pour tester');
console.log('🌐 Testez manuellement: http://localhost:3001/login');
console.log('🔧 En cas de problème persistant, vérifiez les logs navigateur (F12)');
console.log('='.repeat(70));
