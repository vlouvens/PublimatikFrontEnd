/**
 * Script de diagnostic pour le problème d'autorisation avec les cookies
 * À exécuter dans la console du navigateur (F12)
 */

console.log('🔍 DIAGNOSTIC PROBLÈME AUTORISATION - COOKIES')
console.log('==============================================')

// Fonction pour analyser les cookies
function analyzeCookies() {
  console.log('\n1. 📊 ANALYSE DES COOKIES ACTUELS:')

  const allCookies = document.cookie
  console.log('Raw cookies:', allCookies)

  const cookieMap = {}
  if (allCookies) {
    allCookies.split(';').forEach(cookie => {
      const [name, ...valueParts] = cookie.trim().split('=')
      const value = valueParts.join('=') // Rejoint les parties au cas où il y aurait des = dans la valeur
      if (name && value) {
        cookieMap[name] = value
      }
    })
  }

  console.log('Cookies parsés:', cookieMap)

  // Vérifications spécifiques
  const accessToken = cookieMap['access_token']
  const refreshToken = cookieMap['refresh_token']

  console.log('\n2. 🔑 TOKENS TROUVÉS:')
  console.log(
    'access_token:',
    accessToken ? `${accessToken.substring(0, 30)}...` : 'ABSENT'
  )
  console.log(
    'refresh_token:',
    refreshToken ? `${refreshToken.substring(0, 30)}...` : 'ABSENT'
  )

  return { cookieMap, accessToken, refreshToken }
}

// Fonction pour tester un endpoint
async function testEndpoint(url, token = null) {
  console.log(`\n🧪 Test: ${url}`)

  const headers = {
    'Content-Type': 'application/json',
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  try {
    const response = await fetch(url, { headers })
    const status = response.status

    console.log(`Status: ${status}`)

    if (response.ok) {
      const data = await response.json()
      console.log('✅ Succès:', data)
      return { success: true, status, data }
    } else {
      const errorText = await response.text()
      console.log(`❌ Erreur (${status}):`, errorText)
      return { success: false, status, error: errorText }
    }
  } catch (error) {
    console.log('❌ Erreur réseau:', error.message)
    return { success: false, error: error.message }
  }
}

// Fonction principale de diagnostic
async function runDiagnostic() {
  console.log('\n🚀 DÉMARRAGE DU DIAGNOSTIC COMPLET')

  // 1. Analyser les cookies
  const { cookieMap, accessToken, refreshToken } = analyzeCookies()

  // 2. Tester les endpoints critiques
  console.log('\n3. 🎯 TESTS DES ENDPOINTS:')

  const endpoints = [
    '/api/users/me',
    '/api/users/me/stats',
    '/api/users/me/preferences',
  ]

  const results = {}

  for (const endpoint of endpoints) {
    // Test sans token
    console.log(`\n   📡 ${endpoint} (sans token)`)
    const resultNoAuth = await testEndpoint(endpoint)

    // Test avec token si disponible
    if (accessToken) {
      console.log(`\n   🔐 ${endpoint} (avec token)`)
      const resultWithAuth = await testEndpoint(endpoint, accessToken)
      results[endpoint] = {
        withoutAuth: resultNoAuth,
        withAuth: resultWithAuth,
      }
    } else {
      results[endpoint] = { withoutAuth: resultNoAuth, withAuth: null }
    }
  }

  // 3. Analyse des résultats
  console.log('\n4. 📊 ANALYSE DES RÉSULTATS:')

  if (!accessToken) {
    console.log('❌ PROBLÈME IDENTIFIÉ: Aucun access_token dans les cookies')
    console.log(
      '💡 SOLUTION: Vous devez vous connecter ou créer un token de test'
    )
  } else {
    console.log('✅ Token access_token trouvé dans les cookies')

    // Analyser le JWT
    if (accessToken.includes('.') && accessToken.split('.').length === 3) {
      try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]))
        console.log('📋 Payload JWT:', payload)

        const now = Date.now() / 1000
        const expired = payload.exp && payload.exp < now

        console.log('⏰ Expiration:', new Date(payload.exp * 1000))
        console.log('🕐 Maintenant:', new Date())
        console.log('⚠️ Token expiré?', expired ? 'OUI' : 'NON')

        if (expired) {
          console.log('❌ PROBLÈME IDENTIFIÉ: Token expiré!')
          console.log('💡 SOLUTION: Reconnectez-vous ou créez un nouveau token')
        }
      } catch (e) {
        console.log('⚠️ Impossible de décoder le JWT:', e.message)
      }
    } else {
      console.log('⚠️ Token ne semble pas être un JWT valide')
    }

    // Analyser les résultats des tests
    let allTestsFailed = true
    for (const [endpoint, result] of Object.entries(results)) {
      if (result.withAuth && result.withAuth.success) {
        allTestsFailed = false
        break
      }
    }

    if (allTestsFailed) {
      console.log('❌ PROBLÈME: Tous les tests avec token ont échoué')
      console.log('💡 SOLUTIONS POSSIBLES:')
      console.log('   1. Token invalide ou mal formé')
      console.log('   2. Token expiré')
      console.log('   3. Problème avec le middleware JWT côté serveur')
      console.log('   4. Mauvaise signature du token')
    }
  }

  // 4. Actions correctives
  console.log('\n5. 🛠️ ACTIONS CORRECTIVES:')
  console.log('1. Allez sur: http://localhost:3000/auth-test')
  console.log('2. Cliquez sur "Créer Token de Test"')
  console.log('3. Rechargez cette page et relancez ce diagnostic')
  console.log('4. Si le problème persiste, vérifiez les logs serveur')

  return results
}

// Auto-exécution
console.log('📱 Pour lancer le diagnostic, copiez cette ligne dans la console:')
console.log('runDiagnostic()')

// Rendre la fonction accessible globalement
window.runDiagnostic = runDiagnostic
window.analyzeCookies = analyzeCookies
window.testEndpoint = testEndpoint
