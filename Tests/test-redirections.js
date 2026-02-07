#!/usr/bin/env node

/**
 * Script de test pour vérifier les redirections avec session
 */

const fetch = require('node-fetch')

async function testRedirections() {
  console.log('🧪 Test des redirections avec et sans session')
  console.log('='.repeat(50))

  // Test 1: Accès à /login sans session
  console.log('\n1. Test /login sans session (devrait être accessible):')
  try {
    const response = await fetch('http://localhost:3000/login', {
      redirect: 'manual',
      headers: {
        'User-Agent': 'Test-Script',
      },
    })
    console.log(`   Status: ${response.status}`)
    console.log(`   Redirect: ${response.headers.get('location') || 'aucune'}`)
  } catch (error) {
    console.log(`   Erreur: ${error.message}`)
  }

  // Test 2: Accès à /dashboard sans session
  console.log(
    '\n2. Test /dashboard sans session (devrait rediriger vers /login):'
  )
  try {
    const response = await fetch('http://localhost:3000/dashboard', {
      redirect: 'manual',
      headers: {
        'User-Agent': 'Test-Script',
      },
    })
    console.log(`   Status: ${response.status}`)
    console.log(`   Redirect: ${response.headers.get('location') || 'aucune'}`)
  } catch (error) {
    console.log(`   Erreur: ${error.message}`)
  }

  // Test 3: Connexion pour obtenir un token
  console.log('\n3. Test de connexion:')
  try {
    const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Test-Script',
      },
      body: JSON.stringify({
        email: 'admin@publimatik.com',
        password: 'admin123',
      }),
    })

    const loginData = await loginResponse.json()
    console.log(`   Status: ${loginResponse.status}`)
    console.log(`   Success: ${loginData.success}`)

    // Extraire les cookies
    const cookies = loginResponse.headers.get('set-cookie') || ''
    console.log(`   Cookies reçus: ${cookies ? 'Oui' : 'Non'}`)

    // Test 4: Accès à /login avec session (devrait rediriger vers /dashboard)
    if (loginData.success && cookies) {
      console.log(
        '\n4. Test /login avec session (devrait rediriger vers /dashboard):'
      )
      const response = await fetch('http://localhost:3000/login', {
        redirect: 'manual',
        headers: {
          Cookie: cookies,
          'User-Agent': 'Test-Script',
        },
      })
      console.log(`   Status: ${response.status}`)
      console.log(
        `   Redirect: ${response.headers.get('location') || 'aucune'}`
      )

      // Test 5: Accès à /dashboard avec session
      console.log(
        '\n5. Test /dashboard avec session (devrait être accessible):'
      )
      const dashboardResponse = await fetch('http://localhost:3000/dashboard', {
        redirect: 'manual',
        headers: {
          Cookie: cookies,
          'User-Agent': 'Test-Script',
        },
      })
      console.log(`   Status: ${dashboardResponse.status}`)
      console.log(
        `   Redirect: ${dashboardResponse.headers.get('location') || 'aucune'}`
      )
    }
  } catch (error) {
    console.log(`   Erreur de connexion: ${error.message}`)
  }

  console.log('\n' + '='.repeat(50))
  console.log('✅ Tests terminés')
}

testRedirections()
