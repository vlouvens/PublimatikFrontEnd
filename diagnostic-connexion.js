// Test détaillé de connexion avec diagnostics avancés
const fetch = require('node-fetch')
require('dotenv').config({ path: '.env.local' })

console.log('🔍 DIAGNOSTIC DÉTAILLÉ - CONNEXION API BACKEND')
console.log('================================================')

// Configuration
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000'
const LOGIN_ENDPOINT = `${API_BASE_URL}/api/auth/login`

console.log('📋 Configuration détectée:')
console.log(`   API_BASE_URL: ${API_BASE_URL}`)
console.log(`   LOGIN_ENDPOINT: ${LOGIN_ENDPOINT}`)
console.log(`   AUTH_MODE: ${process.env.AUTH_MODE}`)
console.log('')

// Test de connectivité de base
async function testConnectivity() {
  console.log('🌐 Test 1: Connectivité de base')
  console.log('--------------------------------')

  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      timeout: 5000,
    })
    console.log(`✅ API accessible sur ${API_BASE_URL}`)
    console.log(`   Statut: ${response.status} ${response.statusText}`)
  } catch (error) {
    console.log(`❌ API non accessible sur ${API_BASE_URL}`)
    console.log(`   Erreur: ${error.message}`)

    // Test alternatif sur différents ports
    const portsToTest = [5000, 3000, 8000, 4000]
    console.log('🔍 Test des ports alternatifs...')

    for (const port of portsToTest) {
      try {
        const testUrl = `http://localhost:${port}`
        const testResponse = await fetch(`${testUrl}/health`, {
          method: 'GET',
          timeout: 2000,
        })
        console.log(`   ✅ Port ${port}: API trouvée (${testResponse.status})`)
        break
      } catch (portError) {
        console.log(`   ❌ Port ${port}: Non accessible`)
      }
    }
  }
  console.log('')
}

// Test de l'endpoint de connexion
async function testLoginEndpoint() {
  console.log('🔐 Test 2: Endpoint de connexion')
  console.log('---------------------------------')

  try {
    // Test OPTIONS pour vérifier CORS
    const optionsResponse = await fetch(LOGIN_ENDPOINT, {
      method: 'OPTIONS',
      timeout: 5000,
    })
    console.log(`📡 OPTIONS ${LOGIN_ENDPOINT}`)
    console.log(`   Statut: ${optionsResponse.status}`)
    console.log(
      `   Headers CORS:`,
      Object.fromEntries(
        [...optionsResponse.headers.entries()].filter(
          ([key]) =>
            key.toLowerCase().includes('cors') ||
            key.toLowerCase().includes('access-control')
        )
      )
    )

    // Test POST sans données
    const emptyPostResponse = await fetch(LOGIN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
      timeout: 5000,
    })
    console.log(`📡 POST ${LOGIN_ENDPOINT} (vide)`)
    console.log(`   Statut: ${emptyPostResponse.status}`)
    console.log(`   Response: ${await emptyPostResponse.text()}`)
  } catch (error) {
    console.log(`❌ Endpoint de connexion non accessible`)
    console.log(`   Erreur: ${error.message}`)
  }
  console.log('')
}

// Test avec identifiants
async function testWithCredentials(email, password, description = '') {
  console.log(`🔑 Test de connexion${description ? ` - ${description}` : ''}`)
  console.log('--------------------------------------------')

  const requestData = { email, password }
  console.log('📤 Données envoyées:', { email, password: '***' })

  try {
    const startTime = Date.now()
    const response = await fetch(LOGIN_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'Publimatik-Frontend-Test/1.0',
      },
      body: JSON.stringify(requestData),
      timeout: 10000,
    })

    const endTime = Date.now()
    const responseTime = endTime - startTime

    console.log(`📡 Réponse (${responseTime}ms):`)
    console.log(`   Statut: ${response.status} ${response.statusText}`)
    console.log(`   Headers:`, Object.fromEntries(response.headers.entries()))

    const responseText = await response.text()
    console.log(`   Body: ${responseText}`)

    if (response.ok) {
      try {
        const jsonData = JSON.parse(responseText)
        console.log('✅ CONNEXION RÉUSSIE!')
        console.log('📄 Données parsées:', JSON.stringify(jsonData, null, 2))
        return { success: true, data: jsonData }
      } catch (parseError) {
        console.log('⚠️  Réponse OK mais JSON invalide:', parseError.message)
        return { success: false, error: 'Invalid JSON response' }
      }
    } else {
      console.log('❌ CONNEXION ÉCHOUÉE')

      // Analyse des erreurs communes
      if (response.status === 401) {
        console.log('🔍 Analyse: Identifiants probablement incorrects')
      } else if (response.status === 403) {
        console.log('🔍 Analyse: Accès interdit, vérifier les permissions')
      } else if (response.status === 404) {
        console.log("🔍 Analyse: Endpoint non trouvé, vérifier l'URL")
      } else if (response.status === 500) {
        console.log('🔍 Analyse: Erreur serveur, vérifier les logs backend')
      }

      return { success: false, error: responseText, status: response.status }
    }
  } catch (error) {
    console.log('💥 ERREUR DE RÉSEAU')
    console.log(`   Message: ${error.message}`)
    console.log(`   Type: ${error.name}`)

    if (error.message.includes('timeout')) {
      console.log(
        '🔍 Analyse: Timeout - serveur probablement surchargé ou arrêté'
      )
    } else if (error.message.includes('ECONNREFUSED')) {
      console.log('🔍 Analyse: Connexion refusée - serveur probablement arrêté')
    } else if (error.message.includes('ENOTFOUND')) {
      console.log("🔍 Analyse: Host non trouvé - vérifier l'URL")
    }

    return { success: false, error: error.message }
  }
  console.log('')
}

// Exécution des tests
async function runAllTests() {
  await testConnectivity()
  await testLoginEndpoint()

  console.log('🧪 TESTS DE CONNEXION AVEC IDENTIFIANTS')
  console.log('========================================')

  // Test avec les identifiants de test habituels
  console.log('')
  await testWithCredentials(
    'admin@publimatik.com',
    'admin123',
    'Identifiants de test'
  )

  // Test avec des identifiants probables de la BD
  console.log('')
  await testWithCredentials(
    'admin@example.com',
    'password',
    'Identifiants BD alternatifs 1'
  )

  console.log('')
  await testWithCredentials(
    'user@publimatik.com',
    '123456',
    'Identifiants BD alternatifs 2'
  )

  console.log('')
  await testWithCredentials(
    'test@test.com',
    'test123',
    'Identifiants BD alternatifs 3'
  )

  console.log('')
  console.log('📋 RÉSUMÉ DES RECOMMANDATIONS:')
  console.log('==============================')
  console.log("1. Vérifiez que l'API backend est démarrée sur le port 5000")
  console.log(
    '2. Consultez les logs du serveur backend pour voir les tentatives de connexion'
  )
  console.log('3. Vérifiez les identifiants exacts dans la base de données')
  console.log(
    "4. Assurez-vous que l'endpoint /api/auth/login existe côté backend"
  )
  console.log('5. Vérifiez la configuration CORS du serveur backend')
  console.log('')
  console.log('💡 Pour obtenir les vrais identifiants de la BD, vous pouvez:')
  console.log('   - Consulter directement la base de données')
  console.log('   - Vérifier les scripts de seed/migration')
  console.log('   - Regarder la documentation du backend')
}

runAllTests().catch(console.error)
