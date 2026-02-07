console.log('🧪 TEST ENDPOINTS API - DIAGNOSTIC COMPLET')
console.log('===========================================')

async function testAllEndpoints() {
  try {
    console.log('🔍 1. Test des endpoints disponibles...')

    // Test si l'endpoint /refresh existe
    const endpoints = [
      '/api/auth/refresh',
      '/refresh',
      '/api/refresh',
      '/auth/refresh',
    ]

    for (const endpoint of endpoints) {
      try {
        console.log(`\n🔄 Test endpoint: ${endpoint}`)
        const response = await fetch(`http://localhost:5000${endpoint}`, {
          method: 'POST',
          headers: { Accept: 'application/json' },
        })

        console.log(`📡 Status ${endpoint}:`, response.status)

        if (response.status === 404) {
          console.log(`❌ ${endpoint} n'existe pas`)
        } else if (response.status === 401) {
          console.log(`✅ ${endpoint} existe mais nécessite authentification`)
        } else {
          console.log(`✅ ${endpoint} existe`)
          try {
            const data = await response.json()
            console.log(`📄 Réponse:`, JSON.stringify(data, null, 2))
          } catch (e) {
            console.log(`⚠️ Réponse non-JSON`)
          }
        }
      } catch (error) {
        console.log(`❌ Erreur pour ${endpoint}:`, error.message)
      }
    }

    console.log('\n🔍 2. Test avec authentification...')

    // Connexion pour obtenir un token
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'redirectiontest1754677204174@publimatik.com',
        password: 'RedirectionTest2025!',
      }),
    })

    if (loginResponse.ok) {
      const loginData = await loginResponse.json()
      console.log('✅ Connexion réussie')

      if (loginData.refreshToken) {
        console.log(
          '✅ Refresh token reçu:',
          loginData.refreshToken.substring(0, 30) + '...'
        )

        // Test refresh avec le refresh token
        for (const endpoint of endpoints) {
          try {
            console.log(`\n🔄 Test refresh avec token pour: ${endpoint}`)
            const refreshResponse = await fetch(
              `http://localhost:5000${endpoint}`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${loginData.refreshToken}`,
                },
                body: JSON.stringify({
                  refreshToken: loginData.refreshToken,
                }),
              }
            )

            console.log(
              `📡 Status refresh ${endpoint}:`,
              refreshResponse.status
            )

            if (refreshResponse.ok) {
              const refreshData = await refreshResponse.json()
              console.log(`✅ REFRESH FONCTIONNE avec ${endpoint}`)
              console.log(
                `📄 Nouveau token:`,
                refreshData.token
                  ? refreshData.token.substring(0, 30) + '...'
                  : 'Pas de token'
              )
              break
            }
          } catch (error) {
            console.log(`❌ Erreur refresh ${endpoint}:`, error.message)
          }
        }
      } else {
        console.log('❌ Pas de refresh token reçu lors du login')
        console.log('📄 Données login:', JSON.stringify(loginData, null, 2))
      }
    }
  } catch (error) {
    console.error('❌ Erreur globale:', error.message)
  }
}

testAllEndpoints()
