async function testRefreshToken() {
  console.log('🧪 Test du rafraîchissement de token')
  console.log('=' + '='.repeat(40))

  try {
    // D'abord se connecter pour obtenir des cookies
    console.log('🔑 Connexion initiale...')
    const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@publimatik.com',
        password: 'admin123',
      }),
      credentials: 'include',
    })

    const loginData = await loginResponse.json()
    console.log('Login status:', loginResponse.status)
    console.log('Login data:', loginData)

    if (!loginResponse.ok) {
      throw new Error('Échec de connexion')
    }

    const cookies = loginResponse.headers.get('set-cookie')
    console.log('Cookies reçus:', cookies ? 'Oui' : 'Non')

    // Maintenant tester le refresh token
    console.log('\n🔄 Test du refresh token...')
    const refreshResponse = await fetch(
      'http://localhost:3000/api/auth/refresh',
      {
        method: 'POST',
        headers: { Cookie: cookies },
        credentials: 'include',
      }
    )

    console.log('Refresh status:', refreshResponse.status)
    const refreshData = await refreshResponse.json()
    console.log('Refresh data:', refreshData)

    if (refreshResponse.ok) {
      console.log('✅ Rafraîchissement réussi !')
    } else {
      console.log('❌ Échec du rafraîchissement')
    }
  } catch (error) {
    console.error('❌ Erreur durant le test:', error)
  }
}

testRefreshToken()
