async function testSecureAuth() {
  console.log("🧪 Test d'authentification sécurisée")
  console.log('=' + '='.repeat(40))

  try {
    // Test de connexion avec les credentials corrects
    console.log('🔑 Test avec admin@publimatik.com / admin123')

    const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@publimatik.com',
        password: 'admin123',
      }),
      credentials: 'include',
    })

    console.log('Status:', loginResponse.status)
    console.log('Status Text:', loginResponse.statusText)
    console.log('Headers:', [...loginResponse.headers.entries()])

    const data = await loginResponse.json()
    console.log('Réponse JSON:', data)

    if (loginResponse.ok) {
      console.log('✅ Connexion réussie !')
      console.log('👤 Utilisateur:', data.user)
    } else {
      console.log('❌ Échec de connexion')
      console.log('Erreur:', data.error)
    }

    // Test avec des credentials incorrects
    console.log('\n🚫 Test avec des credentials incorrects')

    const badLoginResponse = await fetch(
      'http://localhost:3000/api/auth/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'user@test.com',
          password: 'wrongpassword',
        }),
        credentials: 'include',
      }
    )

    console.log('Status:', badLoginResponse.status)
    const badData = await badLoginResponse.json()
    console.log('Réponse:', badData)
  } catch (error) {
    console.error('❌ Erreur durant le test:', error)
  }
}

testSecureAuth()
