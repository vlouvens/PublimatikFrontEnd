#!/bin/bash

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
AUTH_RESPONSE=$(curl -s -w "%{http_code}" -X POST http://localhost:3001/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"admin@publimatik.com","password":"admin123"}')

HTTP_CODE=${AUTH_RESPONSE: -3}
RESPONSE_BODY=${AUTH_RESPONSE%???}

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
MIDDLEWARE_CODE=${MIDDLEWARE_RESPONSE: -3}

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
