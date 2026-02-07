async function debugAuthentication() {
  console.log("🔍 Debug de l'authentification")
  console.log('==========================================')

  // Vérifier les variables d'environnement
  console.log("\n📋 Variables d'environnement (depuis le navigateur):")
  console.log('- AUTH_MODE:', 'fallback' || 'non défini')
  console.log('- API_URL:', 'http://localhost:3000/api/auth')

  // Test avec les credentials exacts
  console.log('\n🧪 Test avec admin@publimatik.com / admin123')

  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@publimatik.com',
        password: 'admin123',
      }),
      credentials: 'include',
    })

    console.log('\n📡 Réponse détaillée:')
    console.log('- Status:', response.status)
    console.log('- StatusText:', response.statusText)
    console.log('- Headers:', Object.fromEntries(response.headers.entries()))

    const data = await response.json()
    console.log('- Data:', data)

    if (response.ok) {
      console.log('\n✅ SUCCÈS !')
    } else {
      console.log('\n❌ ÉCHEC - Analysons le problème...')

      if (data.error) {
        console.log('Erreur:', data.error)

        if (data.error.includes('mode test')) {
          console.log(
            '💡 Le mode test fonctionne mais les identifiants ne correspondent pas'
          )
        } else if (data.error.includes('verrouillé')) {
          console.log('💡 Le compte est toujours verrouillé')
        }
      }
    }
  } catch (error) {
    console.error('\n💥 Erreur réseau:', error)
  }

  // Test avec d'autres credentials pour éliminer
  console.log('\n🔍 Test de sanity check avec de mauvais credentials:')

  try {
    const badResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'wrong@email.com',
        password: 'wrong',
      }),
      credentials: 'include',
    })

    const badData = await badResponse.json()
    console.log('- Status:', badResponse.status)
    console.log('- Message:', badData.error || badData.message)
  } catch (error) {
    console.error('Erreur:', error)
  }
}

debugAuthentication()
