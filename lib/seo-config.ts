import type { Metadata } from 'next'

interface GenerateSEOMetadataProps {
  title: string
  description: string
  locale: 'fr' | 'en'
  path?: string
  keywords?: string[]
}

/**
 * Générateur de métadonnées SEO pour les pages du site vitrine
 * Configuration experte pour optimiser le référencement de chaque page
 */
export function generateSEOMetadata({
  title,
  description,
  locale,
  path = '',
  keywords = [],
}: GenerateSEOMetadataProps): Metadata {
  const baseUrl = 'https://publimatik.com'
  const fullUrl = `${baseUrl}/${locale}${path}`

  const defaultKeywords =
    locale === 'fr'
      ? [
          'marketing automation',
          'PME',
          'intelligence artificielle',
          'réseaux sociaux',
          'planification contenu',
          'publication automatique',
          'marketing digital',
          'petites entreprises',
        ]
      : [
          'marketing automation',
          'small business',
          'artificial intelligence',
          'social media',
          'content planning',
          'automatic publishing',
          'digital marketing',
          'SME',
        ]

  const combinedKeywords = [...defaultKeywords, ...keywords]

  return {
    title,
    description,
    keywords: combinedKeywords,
    openGraph: {
      title,
      description,
      url: fullUrl,
      siteName: 'Publimatik',
      locale: locale === 'fr' ? 'fr_FR' : 'en_US',
      type: 'website',
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/twitter-image.png'],
    },
    alternates: {
      canonical: fullUrl,
      languages: {
        'fr-FR': `${baseUrl}/fr${path}`,
        'en-US': `${baseUrl}/en${path}`,
      },
    },
  }
}

/**
 * Métadonnées prédéfinies pour les pages principales du site vitrine
 */
export const siteVitrineMeta = {
  fr: {
    home: {
      title: 'Accueil - Publimatik',
      description:
        'Automatisez votre marketing digital avec Publimatik. Solution IA pour PME : planification, création et publication de contenu simplifiées.',
      keywords: ['accueil', 'solution marketing', 'automatisation'],
    },
    features: {
      title: 'Fonctionnalités - Publimatik',
      description:
        'Découvrez toutes les fonctionnalités de Publimatik : planification intelligente, création de contenu IA, analytics et plus encore.',
      keywords: ['fonctionnalités', 'features', 'planification', 'analytics'],
    },
    pricing: {
      title: 'Tarifs - Publimatik',
      description:
        'Plans et tarifs transparents pour Publimatik. Commencez gratuitement et évoluez selon vos besoins.',
      keywords: ['tarifs', 'prix', 'plans', 'gratuit', 'essai'],
    },
    about: {
      title: 'À propos - Publimatik',
      description:
        "Découvrez l'histoire de Publimatik et notre mission d'aider les PME à réussir leur marketing digital.",
      keywords: ['à propos', 'équipe', 'mission', 'histoire'],
    },
  },
  en: {
    home: {
      title: 'Home - Publimatik',
      description:
        'Automate your digital marketing with Publimatik. AI solution for SMEs: simplified planning, creation and content publishing.',
      keywords: ['home', 'marketing solution', 'automation'],
    },
    features: {
      title: 'Features - Publimatik',
      description:
        'Discover all Publimatik features: intelligent planning, AI content creation, analytics and more.',
      keywords: ['features', 'planning', 'analytics', 'AI'],
    },
    pricing: {
      title: 'Pricing - Publimatik',
      description:
        'Transparent plans and pricing for Publimatik. Start free and scale according to your needs.',
      keywords: ['pricing', 'plans', 'free', 'trial'],
    },
    about: {
      title: 'About - Publimatik',
      description:
        "Discover Publimatik's story and our mission to help SMEs succeed in digital marketing.",
      keywords: ['about', 'team', 'mission', 'story'],
    },
  },
}
