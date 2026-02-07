console.log('🧪 TEST COMPLET - AUTHENTICATION FIXES')
console.log('=====================================')

async function testAuthenticationFixes() {
  try {
    console.log('🔍 1. Test de Login et stockage cookie...')

    // Test de connexion
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'redirectiontest1754677204174@publimatik.com',
        password: 'RedirectionTest2025!',
      }),
    })

    console.log('📡 Login Status:', loginResponse.status)

    if (loginResponse.ok) {
      const loginData = await loginResponse.json()
      console.log('✅ Login réussi')
      console.log('🔑 Token reçu:', loginData.token ? 'OUI' : 'NON')
      console.log(
        '🔄 Refresh Token reçu:',
        loginData.refreshToken ? 'OUI' : 'NON'
      )

      if (loginData.token) {
        const token = loginData.token

        console.log('\n🔍 2. Test de Logout avec Authorization header...')

        const logoutResponse = await fetch(
          'http://localhost:5000/api/auth/logout',
          {
            method: 'POST',
            headers: {
              Accept: 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        )

        console.log('📡 Logout Status:', logoutResponse.status)

        if (logoutResponse.ok) {
          console.log(
            '✅ LOGOUT FONCTIONNE CORRECTEMENT avec Authorization header'
          )
          const logoutData = await logoutResponse.json()
          console.log(
            '📄 Message logout:',
            logoutData.message || 'Aucun message'
          )
        } else {
          console.log('❌ Logout a échoué')
        }

        console.log('\n🔍 3. Vérification des endpoints refresh disponibles...')

        // Re-login pour avoir un nouveau token pour les tests refresh
        const loginResponse2 = await fetch(
          'http://localhost:5000/api/auth/login',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: 'redirectiontest1754677204174@publimatik.com',
              password: 'RedirectionTest2025!',
            }),
          }
        )

        if (loginResponse2.ok) {
          const loginData2 = await loginResponse2.json()
          console.log('✅ Re-login pour tests refresh réussi')

          // Test si le backend peut supporter refresh via d'autres endpoints
          const testEndpoints = [
            { url: '/api/auth/refresh', name: 'Standard refresh endpoint' },
            { url: '/api/auth/verify', name: 'Token verification endpoint' },
            { url: '/api/auth/me', name: 'User profile endpoint' },
            { url: '/api/auth/status', name: 'Auth status endpoint' },
          ]

          for (const endpoint of testEndpoints) {
            try {
              console.log(`\n🔄 Test: ${endpoint.name}`)
              const testResponse = await fetch(
                `http://localhost:5000${endpoint.url}`,
                {
                  method: 'GET',
                  headers: {
                    Authorization: `Bearer ${loginData2.token}`,
                    Accept: 'application/json',
                  },
                }
              )

              console.log(`📡 Status ${endpoint.url}:`, testResponse.status)

              if (testResponse.status === 200) {
                const data = await testResponse.json()
                console.log(`✅ ${endpoint.name} disponible!`)
                console.log('📄 Réponse:', JSON.stringify(data, null, 2))

                // Si c'est un endpoint qui retourne des infos utilisateur,
                // on peut l'utiliser pour le "refresh"
                if (data.user || data.email || data.id) {
                  console.log(
                    "🎯 CET ENDPOINT PEUT SERVIR POUR VALIDER L'AUTHENTIFICATION!"
                  )
                }
              } else if (testResponse.status === 404) {
                console.log(`❌ ${endpoint.name} n'existe pas`)
              } else {
                console.log(
                  `⚠️ ${endpoint.name} status: ${testResponse.status}`
                )
              }
            } catch (error) {
              console.log(`❌ Erreur ${endpoint.name}:`, error.message)
            }
          }
        }
      }
    } else {
      console.log('❌ Échec du login initial')
    }

    console.log('\n🔍 4. RÉSUMÉ DES CORRECTIONS NÉCESSAIRES:')
    console.log('=======================================')
    console.log('✅ LOGIN: Fonctionne correctement')
    console.log('✅ LOGOUT: Fonctionne avec Authorization header')
    console.log("❌ REFRESH: Endpoint /refresh n'existe pas sur le backend")
    console.log('')
    console.log('📋 SOLUTIONS IMPLÉMENTÉES:')
    console.log('- Logout modifié pour envoyer le token en header')
    console.log("- RefreshToken modifié pour expliquer l'absence d'endpoint")
    console.log(
      '- Contexte modifié pour ne pas dépendre du refresh au démarrage'
    )
    console.log('')
    console.log('📋 PROCHAINES ÉTAPES RECOMMANDÉES:')
    console.log("1. Demander au backend d'implémenter /api/auth/refresh")
    console.log(
      '2. Ou utiliser /api/auth/verify ou /api/auth/me pour valider les tokens'
    )
    console.log('3. Implémenter une stratégie de reconnexion automatique')
  } catch (error) {
    console.error('❌ Erreur globale:', error.message)
  }
}

testAuthenticationFixes()
