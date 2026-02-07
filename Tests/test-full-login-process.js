// Test détaillé du processus de connexion avec les vrais identifiants
const fetch = require('node-fetch')
require('dotenv').config({ path: '.env.local' })

console.log('🔍 TEST DÉTAILLÉ DU PROCESSUS DE CONNEXION')
console.log('==========================================')

// Identifiants de test qui devraient fonctionner maintenant
const testCredentials = [
  { email: 'user@test.com', password: '@mj0ur123' },
  { email: 'admin@publimatik.com', password: 'admin123' },
  // Ajoutez ici les vrais identifiants que vous avez testés avec succès
]

const API_URL = 'http://localhost:5000/api/auth/login'

async function testFullLoginProcess(email, password) {
  console.log(`\n🔐 TEST COMPLET: ${email}`)
  console.log('═'.repeat(50))

  try {
    console.log('📤 Envoi des données de connexion...')

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ email, password }),
    })

    console.log(
      `📡 Statut de la réponse: ${response.status} ${response.statusText}`
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.log('❌ Réponse HTTP non-OK:')
      console.log(errorText)
      return { success: false, error: `HTTP ${response.status}` }
    }

    const data = await response.json()
    console.log('📄 Données brutes reçues:')
    console.log(JSON.stringify(data, null, 2))

    // Analyse détaillée de la réponse
    if (data.success === true) {
      console.log("✅ SUCCESS: true - Connexion validée par l'API")

      if (data.token) {
        console.log(`🔑 Token reçu: ${data.token.substring(0, 40)}...`)
        console.log(`📏 Longueur du token: ${data.token.length} caractères`)
      } else {
        console.log('⚠️  Pas de token dans la réponse')
      }

      if (data.user) {
        console.log('👤 Données utilisateur:')
        console.log(`   ID: ${data.user.id || 'N/A'}`)
        console.log(`   Email: ${data.user.email || 'N/A'}`)
        console.log(`   Name: ${data.user.name || 'N/A'}`)
        console.log(`   Role: ${data.user.role || 'N/A'}`)
        console.log(`   Plan: ${data.user.plan || 'N/A'}`)
      } else {
        console.log('⚠️  Pas de données utilisateur dans la réponse')
      }

      if (data.refreshToken) {
        console.log(
          `🔄 Refresh token reçu: ${data.refreshToken.substring(0, 20)}...`
        )
      }

      // Test du token en faisant un appel protégé
      if (data.token) {
        console.log('\n🛡️  Test du token avec un appel protégé...')
        try {
          const protectedResponse = await fetch(
            'http://localhost:5000/api/auth/me',
            {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${data.token}`,
                Accept: 'application/json',
              },
            }
          )

          if (protectedResponse.ok) {
            const protectedData = await protectedResponse.json()
            console.log('✅ Token valide ! Données utilisateur confirmées:')
            console.log(JSON.stringify(protectedData, null, 2))
          } else {
            console.log(
              `⚠️  Token non reconnu par l'API protégée (${protectedResponse.status})`
            )
          }
        } catch (tokenError) {
          console.log('⚠️  Impossible de tester le token:', tokenError.message)
        }
      }

      return {
        success: true,
        data,
        hasToken: !!data.token,
        hasUser: !!data.user,
        hasRefreshToken: !!data.refreshToken,
      }
    } else if (data.success === false) {
      console.log("❌ SUCCESS: false - Connexion rejetée par l'API")
      console.log(`📝 Message: ${data.message || 'Pas de message'}`)

      if (data.message) {
        if (
          data.message.includes('verrouillé') ||
          data.message.includes('locked')
        ) {
          console.log('🔒 Compte verrouillé - Attendre quelques minutes')
          return { success: false, type: 'locked', message: data.message }
        } else if (
          data.message.includes('invalides') ||
          data.message.includes('invalid')
        ) {
          console.log('🔑 Identifiants invalides - Vérifier email/password')
          return { success: false, type: 'invalid', message: data.message }
        }
      }

      return { success: false, type: 'unknown', message: data.message }
    } else {
      console.log('⚠️  Format de réponse inattendu')
      console.log(
        'La propriété "success" est manquante ou a une valeur inattendue'
      )
      return { success: false, type: 'format', data }
    }
  } catch (error) {
    console.log('💥 Erreur lors de la connexion:', error.message)
    return { success: false, type: 'network', error: error.message }
  }
}

async function findWorkingCredentials() {
  console.log("🎯 RECHERCHE D'IDENTIFIANTS FONCTIONNELS")
  console.log('=========================================')

  let workingCredentials = null

  for (const credential of testCredentials) {
    const result = await testFullLoginProcess(
      credential.email,
      credential.password
    )

    if (result.success && result.hasToken && result.hasUser) {
      console.log('\n🎉 IDENTIFIANTS FONCTIONNELS TROUVÉS !')
      console.log('=====================================')
      console.log(`📧 Email: ${credential.email}`)
      console.log(`🔑 Password: ${credential.password}`)
      workingCredentials = { credential, result }
      break
    }

    // Pause entre les tests pour éviter le rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000))
  }

  if (!workingCredentials) {
    console.log('\n😞 AUCUN IDENTIFIANT FONCTIONNEL TROUVÉ')
    console.log('======================================')
    console.log('Recommandations:')
    console.log('1. Vérifiez les identifiants dans votre base de données')
    console.log(
      "2. Assurez-vous que l'API backend retourne success:true avec token et user"
    )
    console.log(
      "3. Testez manuellement avec l'interface: http://localhost:3000/test-credentials-bd.html"
    )
  }

  return workingCredentials
}

async function main() {
  const workingCreds = await findWorkingCredentials()

  if (workingCreds) {
    console.log('\n📋 ANALYSE POUR CORRECTION DE REDIRECTION')
    console.log('=========================================')
    console.log('✅ Identifiants validés')
    console.log('✅ Token obtenu')
    console.log('✅ Données utilisateur présentes')
    console.log('')
    console.log('🔧 Le problème de redirection peut venir de:')
    console.log(
      '1. Le contexte SecureAuthContext ne se met pas à jour correctement'
    )
    console.log('2. La redirection setTimeout() ne fonctionne pas')
    console.log('3. Le middleware bloque la redirection')
    console.log(
      "4. Une erreur JavaScript empêche l'exécution de la redirection"
    )
    console.log('')
    console.log(
      `🧪 Testez avec: ${workingCreds.credential.email} / ${workingCreds.credential.password}`
    )
  }
}

main().catch(console.error)
