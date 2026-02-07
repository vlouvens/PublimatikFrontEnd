const https = require('https')
const http = require('http')

// Instructions pour les tests manuels
console.log(`
🧪 TESTS MANUELS DES REDIRECTIONS
================================

1. Ouvrez votre navigateur sur: http://localhost:3000/test-session
2. Cliquez sur "Se connecter (admin)" 
3. Vérifiez que l'état passe à "Connecté: ✅ Oui"
4. Testez les liens de navigation:

   a) Cliquez sur "Aller vers /login"
      ➜ ATTENDU: Redirection vers /dashboard
   
   b) Cliquez sur "Aller vers /register"  
      ➜ ATTENDU: Redirection vers /dashboard
      
   c) Cliquez sur "Aller vers /dashboard"
      ➜ ATTENDU: Accès au dashboard

5. Déconnectez-vous et retestez:
   - "Se déconnecter" puis testez les liens
   - /login et /register devraient être accessibles
   - /dashboard devrait rediriger vers /login

Pour des tests automatiques, voici les URL importantes:
- Page de test: http://localhost:3000/test-session
- Connexion API: http://localhost:3000/api/auth/login
- Déconnexion: http://localhost:3000/logout
`)

// Test automatique simple
async function quickTest() {
  console.log('\n🚀 Test automatique rapide...\n')

  // Test base sans session
  console.log('1. /login sans session:')
  await testUrl('http://localhost:3000/login')

  console.log('2. /dashboard sans session:')
  await testUrl('http://localhost:3000/dashboard')

  console.log(
    '\nPour tester avec session, utilisez la page /test-session dans le navigateur.'
  )
}

function testUrl(url) {
  return new Promise(resolve => {
    const lib = url.startsWith('https') ? https : http
    const req = lib.get(
      url,
      {
        headers: { 'User-Agent': 'Test-Script' },
      },
      res => {
        console.log(`   Status: ${res.statusCode}`)
        console.log(`   Redirect: ${res.headers.location || 'aucune'}\n`)
        resolve()
      }
    )

    req.on('error', err => {
      console.log(`   Erreur: ${err.message}\n`)
      resolve()
    })

    req.end()
  })
}

quickTest()
