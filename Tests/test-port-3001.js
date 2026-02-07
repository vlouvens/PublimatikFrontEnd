async function testPort3001() {
  console.log('🧪 Test du nouveau serveur sur port 3001')
  console.log('=' + '='.repeat(40))

  try {
    const response = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@publimatik.com',
        password: 'admin123',
      }),
      credentials: 'include',
    })

    console.log('Status:', response.status)
    console.log('URL:', response.url)

    const data = await response.json()
    console.log('Réponse:', data)

    if (response.ok && data.success) {
      console.log('\n✅ PARFAIT ! Le serveur sur port 3001 fonctionne')
      console.log('🎯 Solution: Utiliser le port 3001 temporairement')
      console.log('\n🌐 Pages de test disponibles:')
      console.log('- http://localhost:3001/quick-test-login')
      console.log('- http://localhost:3001/login')
      console.log('- http://localhost:3001/dashboard')
    } else {
      console.log('❌ Problème:', data.error || data.message)
    }
  } catch (error) {
    console.error('❌ Erreur:', error.message)
  }
}

testPort3001()
