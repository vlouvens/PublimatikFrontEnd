import { PrismaClient } from '@prisma/client'
import bcryptjs from 'bcryptjs'

const prisma = new PrismaClient()

async function testLogin() {
  try {
    console.log("🔍 Recherche de l'utilisateur test...")

    const user = await prisma.user.findUnique({
      where: {
        email: 'test@publimatik.com',
      },
      include: {
        subscription: true,
      },
    })

    if (!user) {
      console.log('❌ Utilisateur non trouvé')
      return
    }

    console.log('✅ Utilisateur trouvé:')
    console.log('- ID:', user.id)
    console.log('- Email:', user.email)
    console.log('- Nom:', user.name)
    console.log('- Mot de passe haché:', user.password ? 'Oui' : 'Non')
    console.log('- Plan:', user.subscription?.plan)

    // Test du mot de passe
    if (user.password) {
      const testPassword = 'test123456'
      const isValid = await bcryptjs.compare(testPassword, user.password)
      console.log(
        `🔑 Test du mot de passe "${testPassword}":`,
        isValid ? '✅ Valide' : '❌ Invalide'
      )

      // Test avec d'autres variantes
      const testPasswords = ['test123456', 'Test123456', 'TEST123456']
      for (const pwd of testPasswords) {
        const isValidTest = await bcryptjs.compare(pwd, user.password)
        console.log(`   - "${pwd}":`, isValidTest ? '✅' : '❌')
      }
    }
  } catch (error) {
    console.error('❌ Erreur:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testLogin()
