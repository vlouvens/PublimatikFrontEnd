async function testApiConnection() {
  console.log('🧪 Test de connexion API - Port 5000 vs Port 3000')
  console.log('=' + '='.repeat(50))

  // Test 1: Direct sur l'API port 5000
  console.log("\n🔍 Test direct sur l'API port 5000...")
  try {
    const directResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@publimatik.com',
        password: 'admin123',
      }),
    })

    console.log('Status direct 5000:', directResponse.status)
    if (directResponse.ok) {
      const data = await directResponse.json()
      console.log('✅ API port 5000 disponible:', data)
    } else {
      console.log('❌ API port 5000 erreur:', await directResponse.text())
    }
  } catch (error) {
    console.log("❌ Impossible de joindre l'API port 5000:", error.message)
  }

  // Test 2: Via Next.js proxy port 3000
  console.log('\n🔄 Test via Next.js proxy port 3000...')
  try {
    const proxyResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@publimatik.com',
        password: 'admin123',
      }),
    })

    console.log('Status proxy 3000:', proxyResponse.status)
    const data = await proxyResponse.json()
    console.log('Réponse proxy:', data)

    if (proxyResponse.ok) {
      console.log('✅ Next.js proxy fonctionne')
    } else {
      console.log('❌ Next.js proxy erreur')
    }
  } catch (error) {
    console.log('❌ Erreur proxy Next.js:', error.message)
  }
}

testApiConnection()
