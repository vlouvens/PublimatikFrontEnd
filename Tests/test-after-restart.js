async function testAfterRestart() {
  console.log('🔄 Test après redémarrage du serveur')
  console.log('=' + '='.repeat(40))

  console.log('\n📋 Configuration attendue:')
  console.log('- Serveur Next.js: http://localhost:3000')
  console.log('- Mode AUTH: fallback')
  console.log('- Identifiants: admin@publimatik.com / admin123')

  console.log("\n🧪 Test de l'API Next.js...")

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

    console.log('Status:', response.status)
    console.log('URL appelée:', response.url)

    const data = await response.json()
    console.log('Réponse:', data)

    if (response.ok && data.success) {
      console.log('\n✅ SUCCÈS ! Le serveur redémarré fonctionne correctement')
      console.log(
        '🔑 Authentification:',
        data.user ? 'Utilisateur connecté' : "Pas d'utilisateur"
      )

      if (data.message && data.message.includes('mode test')) {
        console.log('🔧 Mode fallback confirmé')
      }

      console.log('\n🌐 Vous pouvez maintenant tester dans le navigateur:')
      console.log('- Page rapide: http://localhost:3000/quick-test-login')
      console.log('- Page normale: http://localhost:3000/login')
    } else {
      console.log('\n❌ Problème détecté')
      console.log('Erreur:', data.error || data.message)
    }
  } catch (error) {
    console.error('\n💥 Erreur de connexion:', error.message)
    console.log(
      "🚨 Le serveur n'est peut-être pas encore prêt, attendez quelques secondes"
    )
  }
}

testAfterRestart()
