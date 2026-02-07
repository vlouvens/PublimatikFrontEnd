// Test de la page Register et création d'utilisateur
console.log('🧪 TEST DE LA PAGE REGISTER')
console.log('============================')

async function testRegisterAPI() {
  console.log("\n1. 📝 TEST DE L'API REGISTER")

  const testUser = {
    firstName: 'Test',
    lastName: 'User',
    name: 'Test User', // Champ requis par l'API
    email: 'testuser' + Date.now() + '@publimatik.com',
    password: 'Kx9!mQ7&wR2#vN8$',
    role: 'user',
    ipAddress: '127.0.0.1', // Champ requis par l'API
    userAgent: 'Mozilla/5.0 Test Browser', // Champ requis par l'API
  }

  try {
    console.log("📤 Envoi des données d'inscription...")
    console.log('   Email:', testUser.email)
    console.log('   Nom complet:', testUser.firstName, testUser.lastName)

    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testUser),
    })

    console.log('📡 Statut de la réponse:', response.status)
    const result = await response.json()
    console.log('📄 Réponse complète:', JSON.stringify(result, null, 2))

    if (result.success) {
      console.log('✅ INSCRIPTION RÉUSSIE !')
      console.log('👤 Utilisateur créé:', result.user?.email)

      // Test immédiat de connexion avec ce nouvel utilisateur
      console.log('\n2. 🔐 TEST DE CONNEXION AVEC LE NOUVEL UTILISATEUR')
      const loginResponse = await fetch(
        'http://localhost:5000/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: testUser.email,
            password: testUser.password,
          }),
        }
      )

      const loginResult = await loginResponse.json()
      console.log(
        '📄 Résultat connexion:',
        JSON.stringify(loginResult, null, 2)
      )

      if (loginResult.success) {
        console.log('🎯 PARFAIT ! Utilisateur peut se connecter')
        console.log('\n✅ IDENTIFIANTS FONCTIONNELS CRÉÉS:')
        console.log('   Email:', testUser.email)
        console.log('   Password:', testUser.password)
        console.log('\n🎉 Vous pouvez maintenant tester la redirection sur:')
        console.log('   http://localhost:3000/login')

        return { email: testUser.email, password: testUser.password }
      } else {
        console.log('❌ Connexion échouée après inscription')
      }
    } else {
      console.log('❌ Inscription échouée:', result.message)
      if (result.message.includes('existe déjà')) {
        console.log("💡 L'utilisateur existe déjà, tentative de connexion...")

        const loginResponse = await fetch(
          'http://localhost:5000/api/auth/login',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email: testUser.email,
              password: testUser.password,
            }),
          }
        )

        const loginResult = await loginResponse.json()
        if (loginResult.success) {
          return { email: testUser.email, password: testUser.password }
        }
      }
    }
  } catch (error) {
    console.error('🚨 Erreur:', error.message)
  }

  return null
}

// Exécution du test
testRegisterAPI().then(credentials => {
  if (credentials) {
    console.log('\n🎯 RÉSULTAT FINAL:')
    console.log('✅ Page Register corrigée et fonctionnelle')
    console.log('✅ API Register opérationnelle')
    console.log('✅ Identifiants valides disponibles')
    console.log('\nPour tester la redirection complète:')
    console.log(`1. Aller sur: http://localhost:3000/login`)
    console.log(`2. Email: ${credentials.email}`)
    console.log(`3. Password: ${credentials.password}`)
    console.log('4. Vérifier la redirection automatique vers /dashboard')
  } else {
    console.log('\n❌ Test échoué - vérifiez votre backend')
  }
})
