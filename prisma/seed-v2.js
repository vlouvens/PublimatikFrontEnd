'use strict'
// Fichier de seed Prisma pour Publimatik v3.0 (adapté au schéma existant)
// À placer dans prisma/seed.ts
// Exécution : npx ts-node prisma/seed.ts
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod }
  }
Object.defineProperty(exports, '__esModule', { value: true })
const client_1 = require('@prisma/client')
const bcryptjs_1 = __importDefault(require('bcryptjs'))
const prisma = new client_1.PrismaClient()
async function main() {
  console.log('🌱 Début du seed des données de test...')
  // Création du hash sécurisé pour le mot de passe par défaut
  const defaultPasswordHash = await bcryptjs_1.default.hash(
    'PublimatikDemo2025!',
    12
  )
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
    // 2. UTILISATEURS DE TEST SÉCURISÉS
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
    // 3. ABONNEMENTS POUR LES UTILISATEURS
    // ============================================================================
    console.log('🔐 Création des abonnements...')
    const starterPlan = plans.find(p => p.name === 'STARTER')
    const proPlan = plans.find(p => p.name === 'PRO')
    const businessPlan = plans.find(p => p.name === 'BUSINESS')
    await Promise.all([
      // Admin avec plan Business
      prisma.subscription.upsert({
        where: { userId: users[0].id },
        update: {},
        create: {
          userId: users[0].id,
          planId: businessPlan?.id,
          plan: 'BUSINESS',
          status: 'ACTIVE',
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 an
        },
      }),
      // Marketing avec plan Pro
      prisma.subscription.upsert({
        where: { userId: users[1].id },
        update: {},
        create: {
          userId: users[1].id,
          planId: proPlan?.id,
          plan: 'PRO',
          status: 'ACTIVE',
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 jours
        },
      }),
      // John avec plan Starter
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
      // Sarah avec plan Pro (trial)
      prisma.subscription.upsert({
        where: { userId: users[3].id },
        update: {},
        create: {
          userId: users[3].id,
          planId: proPlan?.id,
          plan: 'PRO',
          status: 'ACTIVE',
          trialEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 jours d'essai
          currentPeriodEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        },
      }),
    ])
    // ============================================================================
    // 4. PUBLICATIONS DE TEST
    // ============================================================================
    console.log('📝 Insertion des publications de test...')
    const adminUser = users[0]
    const sarahUser = users[3]
    await Promise.all([
      prisma.post.create({
        data: {
          title:
            "Comment automatiser vos publications sans perdre l'authenticité",
          content: `# Comment automatiser vos publications sans perdre l'authenticité

L'automatisation des réseaux sociaux est devenue essentielle pour les entreprises qui souhaitent maintenir une présence constante en ligne.

## Les avantages de l'automation

L'automatisation vous permet de :
- **Gagner du temps** : Programmez vos contenus à l'avance
- **Maintenir la cohérence** : Publiez régulièrement même en vacances  
- **Optimiser les performances** : Publiez aux meilleurs moments

## Conclusion

L'automatisation n'est pas l'ennemi de l'authenticité. C'est un outil qui, bien utilisé, vous libère du temps pour créer du contenu de qualité.`,
          status: 'PUBLISHED',
          platforms: JSON.stringify(['facebook', 'twitter', 'linkedin']),
          tags: JSON.stringify(['automation', 'social-media', 'authenticity']),
          userId: adminUser.id,
          publishedAt: new Date(),
          scheduledAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // Publié hier
        },
      }),
      prisma.post.create({
        data: {
          title: 'Marketing automation : Les erreurs à éviter en 2024',
          content: `# Marketing Automation: Les erreurs à éviter en 2024

Évitez ces erreurs courantes qui peuvent ruiner vos campagnes d'automation marketing.

## Les erreurs les plus fréquentes

1. **Sur-automatiser** : Gardez une part d'humain dans vos interactions
2. **Négliger la segmentation** : Personnalisez vos messages
3. **Ignorer les métriques** : Analysez et optimisez constamment

## Bonnes pratiques

- Testez régulièrement vos workflows
- Gardez vos listes à jour
- Répondez rapidement aux interactions manuelles`,
          status: 'SCHEDULED',
          platforms: JSON.stringify(['linkedin', 'twitter']),
          tags: JSON.stringify(['marketing', 'automation', 'tips']),
          userId: sarahUser.id,
          scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Dans 2 jours
        },
      }),
    ])
    // ============================================================================
    // 5. MODÈLES DE CONTENU
    // ============================================================================
    console.log('📄 Insertion des modèles de contenu...')
    await Promise.all([
      prisma.contentTemplate.create({
        data: {
          title: 'Post de lancement de produit',
          description: "Modèle pour annoncer le lancement d'un nouveau produit",
          content: `🚀 Nous sommes ravis de vous présenter [NOM_PRODUIT] !

🎯 [BÉNÉFICE_PRINCIPAL]
✨ [CARACTÉRISTIQUE_1]
💡 [CARACTÉRISTIQUE_2]
🎉 [CARACTÉRISTIQUE_3]

👇 Découvrez-en plus : [LIEN]

#[HASHTAG1] #[HASHTAG2] #[HASHTAG3]`,
          category: 'product-launch',
          tags: JSON.stringify(['product', 'launch', 'announcement']),
          isPublic: true,
        },
      }),
      prisma.contentTemplate.create({
        data: {
          title: 'Conseil du jour',
          description: 'Modèle pour partager des conseils pratiques',
          content: `💡 Conseil du jour : [TITRE_CONSEIL]

[DESCRIPTION_PROBLÈME]

✅ Solution :
• [ÉTAPE_1]
• [ÉTAPE_2]
• [ÉTAPE_3]

💬 Et vous, quelle est votre astuce préférée ?

#ConseillDuJour #[DOMAINE]`,
          category: 'tips',
          tags: JSON.stringify(['tips', 'advice', 'engagement']),
          isPublic: true,
        },
      }),
    ])
    // ============================================================================
    // 6. PARAMÈTRES SYSTÈME
    // ============================================================================
    console.log('⚙️ Configuration des paramètres système...')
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
      prisma.systemSetting.upsert({
        where: { key: 'maintenance_mode' },
        update: {},
        create: {
          key: 'maintenance_mode',
          value: 'false',
          type: 'BOOLEAN',
          description: 'Mode maintenance activé',
          category: 'GENERAL',
          isPublic: false,
        },
      }),
      prisma.systemSetting.upsert({
        where: { key: 'max_free_posts' },
        update: {},
        create: {
          key: 'max_free_posts',
          value: '10',
          type: 'NUMBER',
          description: 'Nombre maximum de posts pour le plan gratuit',
          category: 'FEATURES',
          isPublic: false,
        },
      }),
    ])
    // ============================================================================
    // 7. LOGS D'AUDIT EXEMPLES
    // ============================================================================
    console.log("📊 Création de logs d'audit d'exemple...")
    await Promise.all([
      prisma.auditLog.create({
        data: {
          userId: users[0].id,
          action: 'LOGIN',
          resource: 'USER',
          resourceId: users[0].id,
          details: JSON.stringify({
            loginMethod: 'email',
            browser: 'Chrome',
            success: true,
          }),
          ipAddress: '192.168.1.100',
          userAgent:
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      }),
      prisma.auditLog.create({
        data: {
          userId: users[3].id,
          action: 'CREATE',
          resource: 'POST',
          details: JSON.stringify({
            title: 'Marketing automation : Les erreurs à éviter en 2024',
            platforms: ['linkedin', 'twitter'],
          }),
          ipAddress: '192.168.1.101',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        },
      }),
    ])
  } catch (error) {
    console.error('❌ Erreur lors du seed:', error)
    throw error
  }
  // ============================================================================
  // 8. STATISTIQUES FINALES
  // ============================================================================
  const stats = {
    plans: await prisma.plan.count(),
    utilisateurs: await prisma.user.count(),
    abonnements: await prisma.subscription.count(),
    posts: await prisma.post.count(),
    modeles: await prisma.contentTemplate.count(),
    parametres: await prisma.systemSetting.count(),
    logs_audit: await prisma.auditLog.count(),
  }
  console.log('\n✅ Seed terminé avec succès !')
  console.log('📊 Données créées :')
  Object.entries(stats).forEach(([key, count]) => {
    console.log(`- ${count} ${key.replace('_', ' ')}`)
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
    console.error('❌ Erreur critique lors du seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    console.log('🔌 Déconnexion de Prisma...')
    await prisma.$disconnect()
  })
