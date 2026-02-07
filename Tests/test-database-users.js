// Test de vérification des utilisateurs en base de données
require('dotenv').config()

async function testUserInDatabase() {
  try {
    console.log('🔍 VÉRIFICATION DES UTILISATEURS EN BASE DE DONNÉES')
    console.log('='.repeat(55))

    // Test de différents endpoints pour trouver les utilisateurs
    const testEndpoints = [
      'http://localhost:5000/api/users',
      'http://localhost:5000/api/auth/users',
      'http://localhost:5000/api/admin/users',
      'http://localhost:5000/api/test/users',
    ]

    for (const endpoint of testEndpoints) {
      try {
        console.log(`\n📡 Test de l'endpoint: ${endpoint}`)
        const response = await fetch(endpoint)
        console.log(`✅ Statut: ${response.status}`)
        if (response.ok) {
          const data = await response.json()
          console.log(`📄 Données:`, JSON.stringify(data, null, 2))
        }
      } catch (error) {
        console.log(`❌ Erreur: ${error.response?.status || 'Network Error'}`)
        if (error.response?.data) {
          console.log(`   Détails:`, error.response.data)
        }
      }
    }

    // Test de création d'un utilisateur de test
    console.log("\n🔧 CRÉATION D'UN UTILISATEUR DE TEST")
    console.log('='.repeat(40))

    try {
      const testUser = {
        email: 'user@test.com',
        password: 'B@nj@ur123',
        role: 'user',
        firstName: 'Test',
        lastName: 'User',
      }

      const createResponse = await axios.post(
        'http://localhost:5000/api/auth/register',
        testUser
      )
      console.log('✅ Utilisateur de test créé:', createResponse.data)

      // Test immédiat de connexion avec cet utilisateur
      console.log("\n🔐 TEST DE CONNEXION AVEC L'UTILISATEUR CRÉÉ")
      const loginResponse = await axios.post(
        'http://localhost:5000/api/auth/login',
        {
          email: testUser.email,
          password: testUser.password,
        }
      )

      console.log(
        '📄 Résultat de connexion:',
        JSON.stringify(loginResponse.data, null, 2)
      )

      if (loginResponse.data.success) {
        console.log('🎯 IDENTIFIANTS FONCTIONNELS TROUVÉS !')
        console.log(`   Email: ${testUser.email}`)
        console.log(`   Password: ${testUser.password}`)
        return { email: testUser.email, password: testUser.password }
      }
    } catch (error) {
      console.log(
        '❌ Erreur création utilisateur:',
        error.response?.data || error.message
      )
    }
  } catch (error) {
    console.error('🚨 Erreur générale:', error.message)
  }

  return null
}

// Exécution
testUserInDatabase().then(credentials => {
  if (credentials) {
    console.log('\n✅ IDENTIFIANTS FONCTIONNELS DISPONIBLES:')
    console.log(`   Email: ${credentials.email}`)
    console.log(`   Password: ${credentials.password}`)
    console.log('\n🎯 Vous pouvez maintenant tester la redirection sur:')
    console.log('   http://localhost:3000/login')
  } else {
    console.log('\n❌ AUCUN IDENTIFIANT FONCTIONNEL - Vérifiez votre backend')
  }
})
