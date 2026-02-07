import { signIn } from 'next-auth/react'

// Script pour tester la connexion
async function testDirectAuth() {
  try {
    console.log('🔐 Test de connexion direct...')

    const result = await fetch(
      'http://localhost:3001/api/auth/callback/credentials',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          email: 'test@publimatik.com',
          password: 'test123456',
          csrfToken: 'test',
          callbackUrl: 'http://localhost:3001/dashboard',
        }),
      }
    )

    console.log('Status:', result.status)
    console.log('Response:', await result.text())
  } catch (error) {
    console.error('❌ Erreur:', error)
  }
}

testDirectAuth()
