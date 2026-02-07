require('dotenv').config({ path: '.env.local' })
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('Création des plans par défaut...')

  // Créer les plans de base
  const plans = [
    {
      name: 'STARTER',
      displayName: 'Débutant',
      displayNameEn: 'Starter',
      description:
        'Parfait pour commencer votre présence sur les réseaux sociaux',
      descriptionEn: 'Perfect to start your social media presence',
      price: 0,
      priceYearly: 0,
      currency: 'EUR',
      maxPosts: 10,
      maxScheduled: 5,
      maxPlatforms: 2,
      maxTeamMembers: 1,
      hasAnalytics: false,
      hasAI: false,
      hasAPI: false,
      hasPriority: false,
      isActive: true,
      sortOrder: 1,
    },
    {
      name: 'PRO',
      displayName: 'Professionnel',
      displayNameEn: 'Professional',
      description: 'Idéal pour les créateurs de contenu et petites entreprises',
      descriptionEn: 'Ideal for content creators and small businesses',
      price: 1999, // 19.99€
      priceYearly: 19990, // 199.90€ (économie de 2 mois)
      currency: 'EUR',
      maxPosts: 100,
      maxScheduled: 50,
      maxPlatforms: 5,
      maxTeamMembers: 3,
      hasAnalytics: true,
      hasAI: true,
      hasAPI: false,
      hasPriority: false,
      isActive: true,
      sortOrder: 2,
    },
    {
      name: 'BUSINESS',
      displayName: 'Entreprise',
      displayNameEn: 'Business',
      description: 'Pour les équipes et entreprises en croissance',
      descriptionEn: 'For growing teams and businesses',
      price: 4999, // 49.99€
      priceYearly: 49990, // 499.90€ (économie de 2 mois)
      currency: 'EUR',
      maxPosts: 500,
      maxScheduled: 200,
      maxPlatforms: 10,
      maxTeamMembers: 10,
      hasAnalytics: true,
      hasAI: true,
      hasAPI: true,
      hasPriority: true,
      isActive: true,
      sortOrder: 3,
    },
  ]

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { name: plan.name },
      update: plan,
      create: plan,
    })
    console.log(`Plan ${plan.name} créé/mis à jour`)
  }

  console.log('Création du super administrateur...')

  // Créer un super administrateur par défaut
  const hashedPassword = await bcrypt.hash('admin123', 12)

  await prisma.user.upsert({
    where: { email: 'admin@publimatik.com' },
    update: {
      role: 'SUPER_ADMIN',
      isActive: true,
    },
    create: {
      email: 'admin@publimatik.com',
      name: 'Super Administrateur',
      password: hashedPassword,
      role: 'SUPER_ADMIN',
      isActive: true,
      emailVerified: new Date(),
    },
  })

  console.log('Super administrateur créé: admin@publimatik.com / admin123')

  console.log('Création des paramètres système par défaut...')

  // Paramètres système par défaut
  const settings = [
    {
      key: 'MAINTENANCE_MODE',
      value: 'false',
      type: 'BOOLEAN',
      category: 'GENERAL',
      description: 'Active le mode maintenance',
    },
    {
      key: 'MAX_USERS',
      value: '10000',
      type: 'NUMBER',
      category: 'GENERAL',
      description: "Nombre maximum d'utilisateurs",
    },
    {
      key: 'ALLOW_REGISTRATION',
      value: 'true',
      type: 'BOOLEAN',
      category: 'SECURITY',
      description: 'Autoriser les nouvelles inscriptions',
    },
    {
      key: 'DEFAULT_PLAN',
      value: 'STARTER',
      type: 'STRING',
      category: 'BILLING',
      description: 'Plan par défaut pour les nouveaux utilisateurs',
    },
    {
      key: 'COMPANY_NAME',
      value: 'Publimatik',
      type: 'STRING',
      category: 'GENERAL',
      description: "Nom de l'entreprise",
    },
  ]

  for (const setting of settings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: setting,
      create: setting,
    })
    console.log(`Paramètre ${setting.key} créé/mis à jour`)
  }

  console.log('Initialisation terminée !')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async e => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
