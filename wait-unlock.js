async function waitForAccountUnlock() {
  console.log('⏰ Attente du déverrouillage du compte admin@publimatik.com')
  console.log('=' + '='.repeat(50))

  const maxAttempts = 20 // Maximum 20 tentatives (10 minutes)
  const intervalMs = 30000 // Attendre 30 secondes entre chaque tentative

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    console.log(
      `\n🔍 Tentative ${attempt}/${maxAttempts} (${new Date().toLocaleTimeString()})`
    )

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@publimatik.com',
          password: 'admin123',
        }),
      })

      const data = await response.json()
      console.log('Status:', response.status)
      console.log('Message:', data.message || data.error)

      if (data.success) {
        console.log('\n🎉 COMPTE DÉVERROUILLÉ ! API disponible')
        console.log('✅ Vous pouvez maintenant utiliser:', {
          email: 'admin@publimatik.com',
          password: 'admin123',
        })

        // Test du proxy Next.js maintenant
        console.log("\n🔄 Test du proxy Next.js avec l'API déverrouillée...")
        const proxyResponse = await fetch(
          'http://localhost:3000/api/auth/login',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: 'admin@publimatik.com',
              password: 'admin123',
            }),
          }
        )

        const proxyData = await proxyResponse.json()
        console.log('Proxy Status:', proxyResponse.status)
        console.log('Proxy Data:', proxyData)

        break
      } else if (data.message && data.message.includes('verrouillé')) {
        const match = data.message.match(/(\d+)\s+minutes?/)
        const minutes = match ? match[1] : '?'
        console.log(`⏳ Toujours verrouillé (${minutes} minutes restantes)`)
      } else {
        console.log('❌ Autre erreur:', data.message || data.error)
      }

      if (attempt < maxAttempts) {
        console.log(`💤 Attente de 30 secondes...`)
        await new Promise(resolve => setTimeout(resolve, intervalMs))
      }
    } catch (error) {
      console.error('❌ Erreur réseau:', error.message)
    }
  }

  console.log('\n🏁 Fin du monitoring')
}

waitForAccountUnlock()
