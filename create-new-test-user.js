console.log('🆕 CRÉATION DE NOUVEAUX IDENTIFIANTS DE TEST')
console.log('===============================================')

async function createNewTestUser() {
  try {
    // Générer un nouvel utilisateur avec timestamp unique
    const timestamp = Date.now()
    const newUser = {
      name: 'Test User Redirection',
      email: `redirectiontest${timestamp}@publimatik.com`,
      password: 'RedirectionTest2025!',
      company: 'Test Redirection Corp',
      phoneNumber: '+33123456789',
      preferredLanguage: 'fr',
    }

    console.log('🔄 1. Création du nouvel utilisateur...')
    console.log('📧 Email:', newUser.email)

    const registerResponse = await fetch(
      'http://localhost:5000/api/auth/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newUser,
          ipAddress: '127.0.0.1',
          userAgent: 'Test Script',
        }),
      }
    )

    console.log('📡 Status inscription:', registerResponse.status)
    const registerData = await registerResponse.json()
    console.log(
      '📄 Réponse inscription:',
      JSON.stringify(registerData, null, 2)
    )

    if (registerData.success) {
      console.log('✅ 2. Utilisateur créé avec succès !')

      // Test immédiat de connexion
      console.log('🔄 3. Test de connexion immédiate...')
      const loginResponse = await fetch(
        'http://localhost:5000/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: newUser.email,
            password: newUser.password,
          }),
        }
      )

      console.log('📡 Status connexion:', loginResponse.status)
      const loginData = await loginResponse.json()
      console.log('📄 Réponse connexion:', JSON.stringify(loginData, null, 2))

      if (loginData.success) {
        console.log('🎉 4. CONNEXION RÉUSSIE !')
        console.log(`
🧪 NOUVEAUX IDENTIFIANTS DE TEST:
================================
Email: ${newUser.email}
Password: ${newUser.password}

🎯 UTILISATION:
1. Aller sur: http://localhost:3000/login?redirect=%2Ffr
2. Utiliser ces identifiants
3. Observer la redirection vers /dashboard (pas vers /fr)
4. Vérifier dans la console du navigateur les logs de redirection

✅ Ces identifiants ne sont PAS verrouillés et peuvent être utilisés immédiatement !
                `)
      } else {
        console.log('❌ Échec de connexion:', loginData.message)
      }
    } else {
      console.log('❌ Échec de création:', registerData.message)
    }
  } catch (error) {
    console.error('❌ Erreur:', error.message)
  }
}

createNewTestUser()
