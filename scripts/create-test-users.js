require('dotenv').config({ path: '.env.local' })
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function createTestUser() {
  console.log("Création d'un utilisateur de test...")

  // Créer un utilisateur de test
  const hashedPassword = await bcrypt.hash('test123', 12)

  // Récupérer le plan STARTER
  const starterPlan = await prisma.plan.findUnique({
    where: { name: 'STARTER' },
  })

  if (!starterPlan) {
    console.error(
      "Plan STARTER non trouvé. Veuillez d'abord exécuter npm run seed-admin"
    )
    process.exit(1)
  }

  const testUser = await prisma.user.upsert({
    where: { email: 'test@publimatik.com' },
    update: {
      role: 'USER',
      isActive: true,
    },
    create: {
      email: 'test@publimatik.com',
      name: 'Utilisateur Test',
      password: hashedPassword,
      role: 'USER',
      isActive: true,
      emailVerified: new Date(),
      subscription: {
        create: {
          planId: starterPlan.id,
          plan: 'STARTER',
          status: 'ACTIVE',
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 jours
        },
      },
    },
  })

  console.log('✅ Utilisateur de test créé:')
  console.log('  Email: test@publimatik.com')
  console.log('  Mot de passe: test123')
  console.log('  Rôle: USER')

  // Créer aussi un admin
  const adminPassword = await bcrypt.hash('admin123', 12)

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: {
      role: 'ADMIN',
      isActive: true,
    },
    create: {
      email: 'admin@test.com',
      name: 'Admin Test',
      password: adminPassword,
      role: 'ADMIN',
      isActive: true,
      emailVerified: new Date(),
      subscription: {
        create: {
          planId: starterPlan.id,
          plan: 'STARTER',
          status: 'ACTIVE',
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      },
    },
  })

  console.log('✅ Admin de test créé:')
  console.log('  Email: admin@test.com')
  console.log('  Mot de passe: admin123')
  console.log('  Rôle: ADMIN')

  console.log('\n🎉 Utilisateurs de test créés avec succès!')
}

createTestUser()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async e => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
