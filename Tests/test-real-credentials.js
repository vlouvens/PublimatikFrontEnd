async function testRealApiCredentials() {
  console.log("🧪 Test avec différents identifiants sur l'API port 5000")
  console.log('=' + '='.repeat(50))

  const testCredentials = [
    { email: 'admin@publimatik.com', password: 'admin123' },
    { email: 'admin@example.com', password: 'admin' },
    { email: 'test@test.com', password: 'test' },
    { email: 'admin', password: 'admin' },
    { email: 'user@test.com', password: 'password' },
  ]

  for (let i = 0; i < testCredentials.length; i++) {
    const { email, password } = testCredentials[i]

    console.log(`\n${i + 1}. Test avec: ${email} / ${password}`)

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (data.success) {
        console.log('✅ SUCCÈS ! Identifiants valides:', data)
        console.log('🎯 Utilisez ces identifiants:', { email, password })
        break
      } else {
        console.log('❌', data.message || 'Identifiants invalides')
      }
    } catch (error) {
      console.log('❌ Erreur:', error.message)
    }
  }

  console.log(
    '\n💡 Si aucun ne fonctionne, vérifiez la documentation de votre API'
  )
}

testRealApiCredentials()
