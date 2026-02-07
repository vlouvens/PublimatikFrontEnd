console.log('🧪 TEST REFRESH TOKEN - DIAGNOSTIC')
console.log('====================================')

async function testRefreshToken() {
  try {
    console.log('🔄 1. Test du refresh token...')

    // D'abord, connexion pour obtenir un token
    console.log('📝 Connexion préalable...')
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'redirectiontest1754677204174@publimatik.com',
        password: 'RedirectionTest2025!',
      }),
    })

    console.log('📡 Status connexion:', loginResponse.status)
    const loginData = await loginResponse.json()

    if (loginData.success && loginData.token) {
      console.log('✅ Connexion réussie, token obtenu')
      console.log('🔑 Token:', loginData.token.substring(0, 30) + '...')
      console.log(
        '🔄 Refresh Token:',
        loginData.refreshToken?.substring(0, 30) + '...'
      )

      // Maintenant test du refresh
      console.log('\n🔄 2. Test de rafraîchissement du token...')

      // Test sans credentials (comme actuellement)
      const refreshResponse = await fetch(
        'http://localhost:5000/api/auth/refresh',
        {
          method: 'POST',
          headers: { Accept: 'application/json' },
        }
      )

      console.log('📡 Status refresh (sans cookies):', refreshResponse.status)
      const refreshData = await refreshResponse.json()
      console.log('📄 Réponse refresh:', JSON.stringify(refreshData, null, 2))

      if (refreshResponse.status === 401) {
        console.log('\n❌ PROBLÈME IDENTIFIÉ:')
        console.log('   - Le refresh token ne peut pas être lu sans cookies')
        console.log(
          "   - L'API backend s'attend à recevoir le refresh token via cookies"
        )
        console.log("   - Actuellement, aucun cookie n'est envoyé")
      }

      // Test avec le refresh token en body (alternative)
      console.log('\n🔄 3. Test avec refresh token en body...')
      const refreshResponse2 = await fetch(
        'http://localhost:5000/api/auth/refresh',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            refreshToken: loginData.refreshToken,
          }),
        }
      )

      console.log('📡 Status refresh (avec body):', refreshResponse2.status)
      const refreshData2 = await refreshResponse2.json()
      console.log(
        '📄 Réponse refresh avec body:',
        JSON.stringify(refreshData2, null, 2)
      )
    } else {
      console.log('❌ Échec de connexion préalable')
    }
  } catch (error) {
    console.error('❌ Erreur:', error.message)
  }
}

testRefreshToken()
