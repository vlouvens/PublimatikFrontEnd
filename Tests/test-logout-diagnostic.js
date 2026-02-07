console.log('🧪 TEST LOGOUT - DIAGNOSTIC')
console.log('=============================')

async function testLogout() {
  try {
    console.log('🔄 1. Test du logout...')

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

      // Maintenant test du logout
      console.log('\n🔄 2. Test de déconnexion...')

      // Test sans credentials (comme actuellement)
      const logoutResponse = await fetch(
        'http://localhost:5000/api/auth/logout',
        {
          method: 'POST',
          headers: { Accept: 'application/json' },
        }
      )

      console.log('📡 Status logout (sans cookies):', logoutResponse.status)

      if (logoutResponse.status === 404) {
        console.log("❌ PROBLÈME: L'endpoint /logout retourne 404")
        console.log(
          "   - L'API backend n'a pas d'endpoint /logout ou il est mal configuré"
        )
      } else if (logoutResponse.status === 401) {
        console.log("❌ PROBLÈME: L'endpoint /logout retourne 401")
        console.log(
          "   - L'API backend ne peut pas identifier l'utilisateur à déconnecter"
        )
        console.log(
          "   - Probablement besoin d'un token ou cookie pour identifier la session"
        )
      } else {
        const logoutData = await logoutResponse.json()
        console.log('📄 Réponse logout:', JSON.stringify(logoutData, null, 2))

        if (logoutResponse.ok) {
          console.log('✅ Logout semble fonctionner côté API')
        } else {
          console.log('❌ Logout a échoué côté API')
        }
      }

      // Test avec le token en header (alternative)
      console.log('\n🔄 3. Test avec token en header...')
      const logoutResponse2 = await fetch(
        'http://localhost:5000/api/auth/logout',
        {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${loginData.token}`,
          },
        }
      )

      console.log(
        '📡 Status logout (avec Authorization header):',
        logoutResponse2.status
      )

      if (logoutResponse2.ok) {
        const logoutData2 = await logoutResponse2.json()
        console.log(
          '📄 Réponse logout avec header:',
          JSON.stringify(logoutData2, null, 2)
        )
        console.log('✅ Logout fonctionne avec Authorization header')
      } else {
        console.log('❌ Logout avec header a aussi échoué')
      }
    } else {
      console.log('❌ Échec de connexion préalable')
    }
  } catch (error) {
    console.error('❌ Erreur:', error.message)
  }
}

testLogout()
