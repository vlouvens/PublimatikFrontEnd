const testUsers = [
  { email: 'admin@test.com', password: 'password123' },
  { email: 'user@test.com', password: 'password123' },
  { email: 'test@publimatik.com', password: 'password123' },
  { email: 'admin@publimatik.com', password: 'admin123' },
  { email: 'demo@test.com', password: 'demo123' },
]

async function testLogin(email, password) {
  try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()
    return { status: response.status, data }
  } catch (error) {
    return { error: error.message }
  }
}

async function findValidCredentials() {
  console.log("🔍 RECHERCHE D'IDENTIFIANTS VALIDES...")

  for (const user of testUsers) {
    console.log(`\n🔐 Test: ${user.email}`)
    const result = await testLogin(user.email, user.password)

    if (result.data?.success) {
      console.log('✅ IDENTIFIANTS VALIDES TROUVÉS!')
      console.log(`Email: ${user.email}`)
      console.log(`Password: ${user.password}`)
      return user
    } else {
      console.log('❌ Invalide')
    }
  }

  console.log('\n❌ Aucun identifiant valide trouvé')
  return null
}

findValidCredentials()
