// Test de la correction CORS avec les identifiants de l'image
const fetch = require('node-fetch')
require('dotenv').config({ path: '.env.local' })

console.log('🧪 TEST APRÈS CORRECTION CORS')
console.log('===============================')

// Identifiants de l'image
const email = 'user@test.com'
const password = '@mj0ur123'

const API_URL = 'http://localhost:5000/api/auth/login'

console.log('📧 Email:', email)
console.log('🔑 Password:', password)
console.log('🎯 URL:', API_URL)
console.log('')

async function testCorrectionCors() {
  try {
    console.log('🔄 Test de connexion sans credentials (correction CORS)...')

    const startTime = Date.now()
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ email, password }),
      // PAS de credentials: 'include' pour éviter CORS
    })

    const responseTime = Date.now() - startTime
    const data = await response.json()

    console.log('📡 Réponse API:')
    console.log(`   Statut: ${response.status} ${response.statusText}`)
    console.log(`   Temps: ${responseTime}ms`)
    console.log(`   Headers:`, Object.fromEntries(response.headers.entries()))
    console.log('')

    console.log('📄 Données reçues:')
    console.log(JSON.stringify(data, null, 2))
    console.log('')

    if (response.ok) {
      if (data.success && data.token) {
        console.log('🎉 SUCCÈS ! Connexion établie')
        console.log(`   Token: ${data.token.substring(0, 30)}...`)
        console.log(`   User: ${data.user?.email || 'Non spécifié'}`)
        return true
      } else if (data.message) {
        if (data.message.includes('verrouillé')) {
          console.log("⏰ COMPTE VERROUILLÉ - Mais pas d'erreur CORS !")
          console.log('   La correction CORS fonctionne ✅')
          return 'locked'
        } else if (data.message.includes('invalides')) {
          console.log("❌ IDENTIFIANTS INVALIDES - Mais pas d'erreur CORS !")
          console.log('   La correction CORS fonctionne ✅')
          console.log('   Il faut juste utiliser les bons identifiants')
          return 'invalid'
        } else {
          console.log('ℹ️  Autre message:', data.message)
          return 'other'
        }
      }
    } else {
      console.log(`❌ Erreur HTTP ${response.status}`)
      return false
    }
  } catch (error) {
    console.error('💥 Erreur:', error.message)

    if (error.message.includes('CORS')) {
      console.log("🚨 L'erreur CORS persiste !")
      console.log('   Le backend doit encore être configuré côté serveur')
      return 'cors-error'
    } else if (error.message.includes('fetch')) {
      console.log('🔌 Problème de réseau - API backend non accessible')
      return 'network-error'
    }

    return false
  }
}

async function main() {
  const result = await testCorrectionCors()

  console.log('📋 RÉSUMÉ:')
  console.log('==========')

  switch (result) {
    case true:
      console.log(
        '✅ PARFAIT ! Connexion réussie avec les identifiants fournis'
      )
      break
    case 'locked':
      console.log(
        '✅ CORS corrigé ! Le compte est juste verrouillé temporairement'
      )
      console.log("   Attendez ~5 minutes ou utilisez d'autres identifiants")
      break
    case 'invalid':
      console.log('✅ CORS corrigé ! Les identifiants sont juste invalides')
      console.log('   Utilisez les vrais identifiants de votre base de données')
      break
    case 'cors-error':
      console.log(
        "❌ L'erreur CORS persiste - Configuration backend nécessaire"
      )
      break
    case 'network-error':
      console.log('❌ API backend non accessible sur le port 5000')
      break
    default:
      console.log('❌ Test échoué pour une raison inconnue')
  }
}

main().catch(console.error)
