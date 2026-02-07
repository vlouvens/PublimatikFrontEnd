// Test de la configuration API backend
console.log('🧪 Test de connexion API Backend sur port 5000')

// Simuler le comportement du SecureAuthService
const getBaseUrl = () => {
  const authMode = process.env.AUTH_MODE || 'backend'

  if (authMode === 'backend') {
    const apiUrl = process.env.API_BASE_URL || 'http://localhost:5000'
    return `${apiUrl}/api/auth`
  } else {
    return '/api/auth'
  }
}

const testBackendConnection = async () => {
  const baseUrl = getBaseUrl()
  console.log('📡 URL de base configurée:', baseUrl)

  try {
    console.log("🔄 Test de connexion à l'API backend...")

    const loginUrl = `${baseUrl}/login`
    console.log('🎯 URL de connexion:', loginUrl)

    const response = await fetch(loginUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@publimatik.com',
        password: 'admin123',
      }),
    })

    console.log(
      '📊 Statut de la réponse:',
      response.status,
      response.statusText
    )

    if (response.ok) {
      const data = await response.json()
      console.log('✅ Connexion réussie!')
      console.log(
        '👤 Données utilisateur:',
        data.user ? data.user.email : 'Pas de données utilisateur'
      )
    } else {
      const errorData = await response.text()
      console.log('❌ Erreur de connexion:', errorData)
    }
  } catch (error) {
    console.error('💥 Erreur de réseau:', error.message)
    console.log("🔍 Vérifiez que l'API backend est démarrée sur le port 5000")
  }
}

// Charger les variables d'environnement
require('dotenv').config({ path: '.env.local' })

// Exécuter le test
testBackendConnection()
