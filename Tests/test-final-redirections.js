async function testAllRedirections() {
  console.log('🧪 Test complet des redirections avec session')
  console.log('=' + '='.repeat(50))

  // 1. Connexion pour obtenir les cookies
  const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@publimatik.com',
      password: 'admin123',
    }),
  })
  const cookies = loginResponse.headers.get('set-cookie')

  console.log('Cookies obtenus:', cookies ? 'Oui' : 'Non')

  if (!cookies) return

  // 2. Tests avec session active
  console.log('\n🔒 Tests AVEC session active:')

  const testsWithSession = [
    { path: '/login', expected: 'Redirection vers /dashboard' },
    { path: '/register', expected: 'Redirection vers /dashboard' },
    { path: '/login-new', expected: 'Redirection vers /dashboard' },
    { path: '/register-new', expected: 'Redirection vers /dashboard' },
    { path: '/dashboard', expected: 'Accès autorisé (200)' },
    { path: '/', expected: 'Redirection vers /dashboard' },
  ]

  for (const test of testsWithSession) {
    const response = await fetch(`http://localhost:3000${test.path}`, {
      headers: { Cookie: cookies },
      redirect: 'manual',
    })

    const redirect = response.headers.get('location') || 'none'
    console.log(
      `   ${test.path} -> Status: ${response.status}, Redirect: ${redirect}`
    )
  }

  // 3. Tests sans session
  console.log('\n🔓 Tests SANS session:')

  const testsWithoutSession = [
    { path: '/login', expected: 'Accès autorisé (200)' },
    { path: '/register', expected: 'Accès autorisé (200)' },
    { path: '/dashboard', expected: 'Redirection vers /login' },
  ]

  for (const test of testsWithoutSession) {
    const response = await fetch(`http://localhost:3000${test.path}`, {
      redirect: 'manual',
    })

    const redirect = response.headers.get('location') || 'none'
    console.log(
      `   ${test.path} -> Status: ${response.status}, Redirect: ${redirect}`
    )
  }

  console.log('\n✅ Tests terminés !')
}

testAllRedirections()
