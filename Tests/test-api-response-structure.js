console.log('🧪 Test de la structure de réponse API Login')
console.log('===========================================')

async function testLoginResponse() {
  try {
    console.log('🔄 1. Appel API login...')
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'testuser1754675089528@publimatik.com',
        password: 'MyS3cur3P@ssw0rd!',
      }),
    })

    console.log('📡 Status:', response.status)
    const data = await response.json()
    console.log('📄 Réponse complète:', JSON.stringify(data, null, 2))

    console.log('\n🔍 2. Analyse de la structure:')
    console.log('   - success:', data.success)
    console.log('   - user present:', !!data.user)
    console.log('   - token present:', !!data.token)
    console.log('   - message:', data.message)

    if (data.user) {
      console.log('\n👤 3. Détails utilisateur:')
      console.log('   - email:', data.user.email)
      console.log('   - id:', data.user.id)
      console.log('   - name:', data.user.name)
    }

    if (data.token) {
      console.log('\n🔑 4. Token:')
      console.log('   - présent: OUI')
      console.log('   - longueur:', data.token.length)
      console.log('   - débute par:', data.token.substring(0, 20) + '...')
    } else {
      console.log('\n❌ 4. TOKEN MANQUANT !')
      console.log('   - Le middleware ne pourra pas fonctionner')
      console.log("   - Il faut que l'API backend retourne le token")
    }
  } catch (error) {
    console.error('❌ Erreur:', error.message)
  }
}

testLoginResponse()
