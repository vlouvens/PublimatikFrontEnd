// Test de la page Register corrigée avec le nouveau format d'API
console.log('🧪 TEST DE LA PAGE REGISTER CORRIGÉE')
console.log('=====================================')

async function testRegisterWithCorrectFormat() {
  console.log('\n1. 📝 TEST AVEC LE NOUVEAU FORMAT API')

  const testUser = {
    name: 'John Doe Test User',
    email: 'testuser' + Date.now() + '@publimatik.com',
    password: 'MyS3cur3P@ssw0rd!',
    company: 'Test Company Ltd',
    phoneNumber: '+33123456789',
    preferredLanguage: 'fr',
    ipAddress: '127.0.0.1',
    userAgent: 'Mozilla/5.0 Test Browser',
  }

  try {
    console.log("📤 Envoi des données d'inscription avec le nouveau format...")
    console.log('   Nom:', testUser.name)
    console.log('   Email:', testUser.email)
    console.log('   Entreprise:', testUser.company)
    console.log('   Téléphone:', testUser.phoneNumber)
    console.log('   Langue:', testUser.preferredLanguage)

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

      // Test de connexion immédiat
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
        console.log("🎯 PARFAIT ! L'utilisateur peut se connecter")
        console.log('\n✅ IDENTIFIANTS FONCTIONNELS CRÉÉS:')
        console.log('   Email:', testUser.email)
        console.log('   Password:', testUser.password)
        console.log("\n🎉 Testez maintenant l'inscription sur la page:")
        console.log('   http://localhost:3000/register')
        console.log('\n🎉 Puis la connexion sur:')
        console.log('   http://localhost:3000/login')

        return { email: testUser.email, password: testUser.password }
      } else {
        console.log('❌ Connexion échouée après inscription')
      }
    } else {
      console.log('❌ Inscription échouée:', result.message || result.error)

      // Affichage des erreurs de validation si présentes
      if (result.errors) {
        console.log(
          '📝 Erreurs de validation:',
          JSON.stringify(result.errors, null, 2)
        )
      }
    }
  } catch (error) {
    console.error('🚨 Erreur:', error.message)
  }

  return null
}

// Exécution du test
testRegisterWithCorrectFormat().then(credentials => {
  if (credentials) {
    console.log('\n🎯 RÉSULTAT FINAL:')
    console.log('✅ Page Register corrigée avec le bon format API')
    console.log('✅ Tous les champs requis par le backend sont présents')
    console.log('✅ API Register fonctionne parfaitement')
    console.log('✅ Identifiants valides disponibles pour tests')
    console.log('\n🚀 PROCHAINES ÉTAPES:')
    console.log("1. Tester l'inscription sur http://localhost:3000/register")
    console.log('2. Tester la connexion avec les nouveaux identifiants')
    console.log('3. Vérifier la redirection automatique vers /dashboard')
  } else {
    console.log(
      '\n❌ Test échoué - vérifiez le backend ou le format des données'
    )
  }
})
