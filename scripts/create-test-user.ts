import { PrismaClient } from '@prisma/client'
import bcryptjs from 'bcryptjs'

const prisma = new PrismaClient()

async function createTestUser() {
  try {
    // Supprimer l'utilisateur test s'il existe déjà
    await prisma.user.deleteMany({
      where: {
        email: 'test@publimatik.com',
      },
    })

    // Créer un hash du mot de passe
    const hashedPassword = await bcryptjs.hash('test123456', 12)

    // Créer l'utilisateur de test
    const user = await prisma.user.create({
      data: {
        name: 'Utilisateur Test',
        email: 'test@publimatik.com',
        password: hashedPassword,
        emailVerified: new Date(),
        subscription: {
          create: {
            plan: 'PRO',
            status: 'ACTIVE',
            currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 an
          },
        },
      },
      include: {
        subscription: true,
      },
    })

    console.log('✅ Utilisateur de test créé avec succès!')
    console.log('📧 Email: test@publimatik.com')
    console.log('🔑 Mot de passe: test123456')
    console.log('👤 Nom:', user.name)
    console.log('💳 Plan:', user.subscription?.plan)
  } catch (error) {
    console.error("❌ Erreur lors de la création de l'utilisateur:", error)
  } finally {
    await prisma.$disconnect()
  }
}

createTestUser()
