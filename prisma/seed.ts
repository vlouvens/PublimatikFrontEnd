// Fichier de seed Prisma pour Publimatik v3.0 (données multilingues de test)
// À placer dans prisma/seed.ts
// Exécution : npx prisma db seed

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Début du seed des données multilingues...')

  // Création du hash sécurisé pour le mot de passe par défaut
  const defaultPasswordHash = await bcrypt.hash('PublimatikDemo2025!', 12)

  try {
    // ============================================================================
    // 1. LANGUES SUPPORTÉES
    // ============================================================================
    console.log('📚 Insertion des langues supportées...')

    await prisma.supportedLanguage.createMany({
      data: [
        { code: 'fr', label: 'Français' },
        { code: 'en', label: 'English' },
      ],
      skipDuplicates: true,
    })

    // ============================================================================
    // 2. TEXTES D'INTERFACE (I18N)
    // ============================================================================
    console.log("🌐 Insertion des textes d'interface...")

    const i18nTexts = [
      { key: 'common.save', locale: 'fr', value: 'Enregistrer', context: 'ui' },
      { key: 'common.save', locale: 'en', value: 'Save', context: 'ui' },
      { key: 'common.cancel', locale: 'fr', value: 'Annuler', context: 'ui' },
      { key: 'common.cancel', locale: 'en', value: 'Cancel', context: 'ui' },
      { key: 'common.delete', locale: 'fr', value: 'Supprimer', context: 'ui' },
      { key: 'common.delete', locale: 'en', value: 'Delete', context: 'ui' },
      { key: 'common.edit', locale: 'fr', value: 'Modifier', context: 'ui' },
      { key: 'common.edit', locale: 'en', value: 'Edit', context: 'ui' },
      {
        key: 'welcome.title',
        locale: 'fr',
        value: 'Bienvenue sur Publimatik',
        context: 'ui',
      },
      {
        key: 'welcome.title',
        locale: 'en',
        value: 'Welcome to Publimatik',
        context: 'ui',
      },
      {
        key: 'welcome.subtitle',
        locale: 'fr',
        value: 'Votre plateforme de marketing automation',
        context: 'ui',
      },
      {
        key: 'welcome.subtitle',
        locale: 'en',
        value: 'Your marketing automation platform',
        context: 'ui',
      },
      {
        key: 'nav.dashboard',
        locale: 'fr',
        value: 'Tableau de bord',
        context: 'ui',
      },
      { key: 'nav.dashboard', locale: 'en', value: 'Dashboard', context: 'ui' },
      { key: 'nav.posts', locale: 'fr', value: 'Publications', context: 'ui' },
      { key: 'nav.posts', locale: 'en', value: 'Posts', context: 'ui' },
      { key: 'nav.calendar', locale: 'fr', value: 'Calendrier', context: 'ui' },
      { key: 'nav.calendar', locale: 'en', value: 'Calendar', context: 'ui' },
      {
        key: 'nav.analytics',
        locale: 'fr',
        value: 'Statistiques',
        context: 'ui',
      },
      { key: 'nav.analytics', locale: 'en', value: 'Analytics', context: 'ui' },
      { key: 'nav.settings', locale: 'fr', value: 'Paramètres', context: 'ui' },
      { key: 'nav.settings', locale: 'en', value: 'Settings', context: 'ui' },
      {
        key: 'error.required_field',
        locale: 'fr',
        value: 'Ce champ est obligatoire',
        context: 'validation',
      },
      {
        key: 'error.required_field',
        locale: 'en',
        value: 'This field is required',
        context: 'validation',
      },
      {
        key: 'error.invalid_email',
        locale: 'fr',
        value: 'Adresse e-mail invalide',
        context: 'validation',
      },
      {
        key: 'error.invalid_email',
        locale: 'en',
        value: 'Invalid email address',
        context: 'validation',
      },
    ]

    await prisma.i18nText.createMany({
      data: i18nTexts,
      skipDuplicates: true,
    })

    // ============================================================================
    // 3. RÔLES ET PERMISSIONS
    // ============================================================================
    console.log('🔐 Insertion des rôles et permissions...')

    const roles = await Promise.all([
      prisma.role.upsert({
        where: { code: 'superadmin' },
        update: {},
        create: { code: 'superadmin', label: 'Super Administrateur' },
      }),
      prisma.role.upsert({
        where: { code: 'admin' },
        update: {},
        create: { code: 'admin', label: 'Administrateur' },
      }),
      prisma.role.upsert({
        where: { code: 'editor' },
        update: {},
        create: { code: 'editor', label: 'Éditeur' },
      }),
      prisma.role.upsert({
        where: { code: 'user' },
        update: {},
        create: { code: 'user', label: 'Utilisateur' },
      }),
    ])

    const permissions = await Promise.all([
      prisma.permission.upsert({
        where: { code: 'create_post' },
        update: {},
        create: { code: 'create_post', label: 'Créer une publication' },
      }),
      prisma.permission.upsert({
        where: { code: 'edit_post' },
        update: {},
        create: { code: 'edit_post', label: 'Éditer une publication' },
      }),
      prisma.permission.upsert({
        where: { code: 'delete_post' },
        update: {},
        create: { code: 'delete_post', label: 'Supprimer une publication' },
      }),
      prisma.permission.upsert({
        where: { code: 'publish_post' },
        update: {},
        create: { code: 'publish_post', label: 'Publier une publication' },
      }),
      prisma.permission.upsert({
        where: { code: 'manage_users' },
        update: {},
        create: { code: 'manage_users', label: 'Gérer les utilisateurs' },
      }),
      prisma.permission.upsert({
        where: { code: 'view_analytics' },
        update: {},
        create: { code: 'view_analytics', label: 'Voir les statistiques' },
      }),
    ])

    // ============================================================================
    // 4. ENTREPRISES DE TEST
    // ============================================================================
    console.log('🏢 Insertion des entreprises...')

    const companies = await Promise.all([
      prisma.company.upsert({
        where: { name: 'Publimatik SAS' },
        update: {},
        create: {
          name: 'Publimatik SAS',
          description: 'Éditeur de la plateforme Publimatik',
          sector: 'Technology',
          size: 'startup',
        },
      }),
      prisma.company.upsert({
        where: { name: 'Digital Marketing Pro' },
        update: {},
        create: {
          name: 'Digital Marketing Pro',
          description:
            'Agence de marketing digital spécialisée en réseaux sociaux',
          sector: 'Marketing',
          size: 'small',
        },
      }),
      prisma.company.upsert({
        where: { name: 'Tech Solutions Inc' },
        update: {},
        create: {
          name: 'Tech Solutions Inc',
          description: 'Solutions technologiques pour entreprises',
          sector: 'Technology',
          size: 'medium',
        },
      }),
    ])

    // ============================================================================
    // 5. PLANS D'ABONNEMENT
    // ============================================================================
    console.log("💳 Insertion des plans d'abonnement...")

    await Promise.all([
      prisma.subscriptionPlan.upsert({
        where: { code: 'free' },
        update: {},
        create: { code: 'free', priceCents: 0, durationMonths: 1 },
      }),
      prisma.subscriptionPlan.upsert({
        where: { code: 'pro' },
        update: {},
        create: { code: 'pro', priceCents: 2999, durationMonths: 1 },
      }),
      prisma.subscriptionPlan.upsert({
        where: { code: 'business' },
        update: {},
        create: { code: 'business', priceCents: 9999, durationMonths: 1 },
      }),
    ])

    // ============================================================================
    // 6. UTILISATEURS DE TEST SÉCURISÉS
    // ============================================================================
    console.log('👥 Insertion des utilisateurs de test...')

    const superadminRole = roles.find(r => r.code === 'superadmin')
    const adminRole = roles.find(r => r.code === 'admin')
    const editorRole = roles.find(r => r.code === 'editor')
    const userRole = roles.find(r => r.code === 'user')
    const publimatikCompany = companies.find(c => c.name === 'Publimatik SAS')
    const techSolutionsCompany = companies.find(
      c => c.name === 'Tech Solutions Inc'
    )
    const digitalMarketingCompany = companies.find(
      c => c.name === 'Digital Marketing Pro'
    )

    const users = await Promise.all([
      prisma.user.upsert({
        where: { email: 'admin@publimatik.com' },
        update: {},
        create: {
          email: 'admin@publimatik.com',
          passwordHash: defaultPasswordHash,
          firstName: 'Jean',
          lastName: 'Dupont',
          phone: '+33123456789',
          locale: 'fr',
          isActive: true,
          isConfirmed: true,
          roleId: superadminRole?.id,
          companyId: publimatikCompany?.id,
        },
      }),
      prisma.user.upsert({
        where: { email: 'marketing@publimatik.com' },
        update: {},
        create: {
          email: 'marketing@publimatik.com',
          passwordHash: defaultPasswordHash,
          firstName: 'Marie',
          lastName: 'Martin',
          phone: '+33123456790',
          locale: 'fr',
          isActive: true,
          isConfirmed: true,
          roleId: adminRole?.id,
          companyId: publimatikCompany?.id,
        },
      }),
      prisma.user.upsert({
        where: { email: 'john@techsolutions.com' },
        update: {},
        create: {
          email: 'john@techsolutions.com',
          passwordHash: defaultPasswordHash,
          firstName: 'John',
          lastName: 'Smith',
          phone: '+1234567890',
          locale: 'en',
          isActive: true,
          isConfirmed: true,
          roleId: userRole?.id,
          companyId: techSolutionsCompany?.id,
        },
      }),
      prisma.user.upsert({
        where: { email: 'sarah@digitalmarketingpro.com' },
        update: {},
        create: {
          email: 'sarah@digitalmarketingpro.com',
          passwordHash: defaultPasswordHash,
          firstName: 'Sarah',
          lastName: 'Johnson',
          phone: '+33987654321',
          locale: 'en',
          isActive: true,
          isConfirmed: true,
          roleId: editorRole?.id,
          companyId: digitalMarketingCompany?.id,
        },
      }),
    ])

    // ============================================================================
    // 7. PUBLICATIONS MULTILINGUES DE TEST
    // ============================================================================
    console.log('📝 Insertion des publications multilingues...')

    const adminUser = users[0]
    const sarahUser = users[3]

    if (adminUser && sarahUser) {
      const posts = await Promise.all([
        prisma.post.create({
          data: {
            userId: adminUser.id,
            isPublished: true,
            translations: {
              create: [
                {
                  locale: 'fr',
                  title:
                    "Comment automatiser vos publications sans perdre l'authenticité",
                  content:
                    "L'automatisation des réseaux sociaux est devenue essentielle pour les entreprises qui souhaitent maintenir une présence constante en ligne...",
                },
                {
                  locale: 'en',
                  title:
                    'How to automate your posts without losing authenticity',
                  content:
                    'Social media automation has become essential for businesses looking to maintain a consistent online presence...',
                },
              ],
            },
          },
        }),
        prisma.post.create({
          data: {
            userId: sarahUser.id,
            isPublished: false,
            translations: {
              create: [
                {
                  locale: 'fr',
                  title: 'Marketing automation : Les erreurs à éviter en 2024',
                  content:
                    "Évitez ces erreurs courantes qui peuvent ruiner vos campagnes d'automation marketing...",
                },
                {
                  locale: 'en',
                  title: 'Marketing Automation: Mistakes to avoid in 2024',
                  content:
                    'Avoid these common mistakes that can ruin your marketing automation campaigns...',
                },
              ],
            },
          },
        }),
      ])
    }

    // ============================================================================
    // 8. PAGES CMS POUR SITE VITRINE
    // ============================================================================
    console.log('📄 Insertion des pages CMS...')

    await Promise.all([
      prisma.page.create({
        data: {
          slug: 'accueil',
          translations: {
            create: [
              {
                locale: 'fr',
                title: 'Accueil - Publimatik',
                content:
                  '# Bienvenue sur Publimatik\n\nVotre plateforme de marketing automation nouvelle génération.',
              },
              {
                locale: 'en',
                title: 'Home - Publimatik',
                content:
                  '# Welcome to Publimatik\n\nYour next-generation marketing automation platform.',
              },
            ],
          },
        },
      }),
      prisma.page.create({
        data: {
          slug: 'about',
          translations: {
            create: [
              {
                locale: 'fr',
                title: 'À propos - Publimatik',
                content:
                  '# À propos de Publimatik\n\nDécouvrez notre mission et notre équipe.',
              },
              {
                locale: 'en',
                title: 'About - Publimatik',
                content:
                  '# About Publimatik\n\nDiscover our mission and our team.',
              },
            ],
          },
        },
      }),
    ])
  } catch (error) {
    console.error('❌ Erreur lors du seed:', error)
    throw error
  }

  // ============================================================================
  // 9. STATISTIQUES FINALES
  // ============================================================================
  const stats = {
    langues: await prisma.supportedLanguage.count(),
    textes_i18n: await prisma.i18nText.count(),
    roles: await prisma.role.count(),
    permissions: await prisma.permission.count(),
    entreprises: await prisma.company.count(),
    plans: await prisma.subscriptionPlan.count(),
    utilisateurs: await prisma.user.count(),
    posts: await prisma.post.count(),
    pages_cms: await prisma.page.count(),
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
    '- sarah@digitalmarketingpro.com (Editor) - Mot de passe: PublimatikDemo2025!'
  )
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
