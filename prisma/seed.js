// Seed simplifié pour Publimatik v3.0 (JavaScript)
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Début du seed des données de test...')

  // Création du hash sécurisé pour le mot de passe par défaut
  const defaultPasswordHash = await bcrypt.hash('PublimatikDemo2025!', 12)

  try {
    // ============================================================================
    // 1. PLANS D'ABONNEMENT
    // ============================================================================
    console.log("💳 Insertion des plans d'abonnement...")

    const plans = await Promise.all([
      prisma.plan.upsert({
        where: { name: 'STARTER' },
        update: {},
        create: {
          name: 'STARTER',
          displayName: 'Gratuit',
          displayNameEn: 'Free',
          description: 'Plan gratuit pour découvrir Publimatik',
          descriptionEn: 'Free plan to discover Publimatik',
          price: 0,
          priceYearly: 0,
          maxPosts: 10,
          maxScheduled: 5,
          maxPlatforms: 2,
          maxTeamMembers: 1,
          hasAnalytics: false,
          hasAI: false,
          hasAPI: false,
          hasPriority: false,
          sortOrder: 1,
        },
      }),
      prisma.plan.upsert({
        where: { name: 'PRO' },
        update: {},
        create: {
          name: 'PRO',
          displayName: 'Professionnel',
          displayNameEn: 'Professional',
          description: 'Pour les professionnels du marketing',
          descriptionEn: 'For marketing professionals',
          price: 29.99,
          priceYearly: 299.9,
          maxPosts: 100,
          maxScheduled: 50,
          maxPlatforms: 5,
          maxTeamMembers: 3,
          hasAnalytics: true,
          hasAI: true,
          hasAPI: false,
          hasPriority: true,
          sortOrder: 2,
        },
      }),
      prisma.plan.upsert({
        where: { name: 'BUSINESS' },
        update: {},
        create: {
          name: 'BUSINESS',
          displayName: 'Business',
          displayNameEn: 'Business',
          description: 'Pour les équipes marketing',
          descriptionEn: 'For marketing teams',
          price: 99.99,
          priceYearly: 999.9,
          maxPosts: 500,
          maxScheduled: 200,
          maxPlatforms: 10,
          maxTeamMembers: 10,
          hasAnalytics: true,
          hasAI: true,
          hasAPI: true,
          hasPriority: true,
          sortOrder: 3,
        },
      }),
    ])

    // ============================================================================
    // 2. UTILISATEURS DE TEST
    // ============================================================================
    console.log('👥 Insertion des utilisateurs de test...')

    const users = await Promise.all([
      prisma.user.upsert({
        where: { email: 'admin@publimatik.com' },
        update: {},
        create: {
          name: 'Jean Dupont',
          email: 'admin@publimatik.com',
          password: defaultPasswordHash,
          role: 'SUPER_ADMIN',
          isActive: true,
          emailVerified: new Date(),
        },
      }),
      prisma.user.upsert({
        where: { email: 'marketing@publimatik.com' },
        update: {},
        create: {
          name: 'Marie Martin',
          email: 'marketing@publimatik.com',
          password: defaultPasswordHash,
          role: 'ADMIN',
          isActive: true,
          emailVerified: new Date(),
        },
      }),
      prisma.user.upsert({
        where: { email: 'john@techsolutions.com' },
        update: {},
        create: {
          name: 'John Smith',
          email: 'john@techsolutions.com',
          password: defaultPasswordHash,
          role: 'USER',
          isActive: true,
          emailVerified: new Date(),
        },
      }),
      prisma.user.upsert({
        where: { email: 'sarah@digitalmarketingpro.com' },
        update: {},
        create: {
          name: 'Sarah Johnson',
          email: 'sarah@digitalmarketingpro.com',
          password: defaultPasswordHash,
          role: 'USER',
          isActive: true,
          emailVerified: new Date(),
        },
      }),
    ])

    // ============================================================================
    // 3. ABONNEMENTS
    // ============================================================================
    console.log('🔐 Création des abonnements...')

    const starterPlan = plans.find(p => p.name === 'STARTER')
    const proPlan = plans.find(p => p.name === 'PRO')
    const businessPlan = plans.find(p => p.name === 'BUSINESS')

    await Promise.all([
      prisma.subscription.upsert({
        where: { userId: users[0].id },
        update: {},
        create: {
          userId: users[0].id,
          planId: businessPlan?.id,
          plan: 'BUSINESS',
          status: 'ACTIVE',
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        },
      }),
      prisma.subscription.upsert({
        where: { userId: users[1].id },
        update: {},
        create: {
          userId: users[1].id,
          planId: proPlan?.id,
          plan: 'PRO',
          status: 'ACTIVE',
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      }),
      prisma.subscription.upsert({
        where: { userId: users[2].id },
        update: {},
        create: {
          userId: users[2].id,
          planId: starterPlan?.id,
          plan: 'STARTER',
          status: 'ACTIVE',
        },
      }),
      prisma.subscription.upsert({
        where: { userId: users[3].id },
        update: {},
        create: {
          userId: users[3].id,
          planId: proPlan?.id,
          plan: 'PRO',
          status: 'ACTIVE',
          trialEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          currentPeriodEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        },
      }),
    ])

    // ============================================================================
    // 4. PUBLICATIONS
    // ============================================================================
    console.log('📝 Insertion des publications...')

    await Promise.all([
      prisma.post.create({
        data: {
          title:
            "Comment automatiser vos publications sans perdre l'authenticité",
          content: `# Comment automatiser vos publications sans perdre l'authenticité

L'automatisation des réseaux sociaux est devenue essentielle pour les entreprises.

## Les avantages
- Gain de temps
- Cohérence
- Optimisation

## Conclusion
Un outil bien utilisé pour créer du contenu de qualité.`,
          status: 'PUBLISHED',
          platforms: JSON.stringify(['facebook', 'twitter', 'linkedin']),
          tags: JSON.stringify(['automation', 'social-media']),
          userId: users[0].id,
          publishedAt: new Date(),
        },
      }),
      prisma.post.create({
        data: {
          title: 'Marketing automation : Les erreurs à éviter en 2024',
          content: `# Marketing Automation: Les erreurs à éviter

## Les erreurs fréquentes
1. Sur-automatiser
2. Négliger la segmentation  
3. Ignorer les métriques

## Bonnes pratiques
- Tester régulièrement
- Garder les listes à jour
- Répondre rapidement`,
          status: 'SCHEDULED',
          platforms: JSON.stringify(['linkedin', 'twitter']),
          tags: JSON.stringify(['marketing', 'automation']),
          userId: users[3].id,
          scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        },
      }),
    ])

    // ============================================================================
    // 5. PARAMÈTRES SYSTÈME
    // ============================================================================
    console.log('⚙️ Configuration système...')

    await Promise.all([
      prisma.systemSetting.upsert({
        where: { key: 'app_name' },
        update: {},
        create: {
          key: 'app_name',
          value: 'Publimatik',
          type: 'STRING',
          description: "Nom de l'application",
          category: 'GENERAL',
          isPublic: true,
        },
      }),
      prisma.systemSetting.upsert({
        where: { key: 'app_version' },
        update: {},
        create: {
          key: 'app_version',
          value: '3.0.0',
          type: 'STRING',
          description: "Version de l'application",
          category: 'GENERAL',
          isPublic: true,
        },
      }),
    ])
  } catch (error) {
    console.error('❌ Erreur lors du seed:', error)
    throw error
  }

  // Statistiques
  const stats = {
    plans: await prisma.plan.count(),
    utilisateurs: await prisma.user.count(),
    abonnements: await prisma.subscription.count(),
    posts: await prisma.post.count(),
    parametres: await prisma.systemSetting.count(),
  }

  console.log('\n✅ Seed terminé avec succès !')
  console.log('📊 Données créées :')
  Object.entries(stats).forEach(([key, count]) => {
    console.log(`- ${count} ${key}`)
  })

  console.log('\n🔑 Comptes de test créés :')
  console.log(
    '- admin@publimatik.com (Super Admin) - Mot de passe: PublimatikDemo2025!'
  )
  console.log(
    '- marketing@publimatik.com (Admin) - Mot de passe: PublimatikDemo2025!'
  )
  console.log(
    '- john@techsolutions.com (User) - Mot de passe: PublimatikDemo2025!'
  )
  console.log(
    '- sarah@digitalmarketingpro.com (User) - Mot de passe: PublimatikDemo2025!'
  )

  console.log('\n🎯 Pour accéder à Prisma Studio :')
  console.log('npx prisma studio')
  console.log('Interface disponible sur : http://localhost:5555')
}

main()
  .catch(e => {
    console.error('❌ Erreur critique:', e)
    process.exit(1)
  })
  .finally(async () => {
    console.log('🔌 Déconnexion de Prisma...')
    await prisma.$disconnect()
  })
