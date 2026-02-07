import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import '@/styles/rich-text-editor.css'
import { Providers } from '@/components/providers'

const inter = Inter({ subsets: ['latin'] })

/**
 * Métadonnées SEO optimisées pour le site vitrine Publimatik
 * Configuration experte pour maximiser le référencement
 */
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://publimatik.com'),
  title: {
    template: '%s | Publimatik - Marketing Automation pour PME',
    default:
      'Publimatik - Automatisez votre Marketing Digital | Solution IA pour PME',
  },
  description:
    "Publimatik aide les petites entreprises à automatiser leur marketing digital avec l'IA. Planification, création de contenu, publication multi-plateformes. Essai gratuit.",
  keywords: [
    'marketing automation',
    'PME',
    'intelligence artificielle',
    'réseaux sociaux',
    'planification contenu',
    'publication automatique',
    'marketing digital',
    'petites entreprises',
    'SaaS marketing',
    'gestion réseaux sociaux',
  ],
  authors: [{ name: 'Publimatik Team' }],
  creator: 'Publimatik',
  publisher: 'Publimatik',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    alternateLocale: ['en_US'],
    url: 'https://publimatik.com',
    siteName: 'Publimatik',
    title: 'Publimatik - Marketing Automation IA pour PME',
    description:
      'Automatisez votre marketing digital avec notre IA spécialisée pour les petites entreprises. Planification, création et publication de contenu simplifiées.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Publimatik - Marketing Automation IA',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@publimatik',
    creator: '@publimatik',
    title: 'Publimatik - Marketing Automation IA pour PME',
    description:
      'Automatisez votre marketing digital avec notre IA spécialisée pour les petites entreprises.',
    images: ['/twitter-image.png'],
  },
  alternates: {
    canonical: 'https://publimatik.com',
    languages: {
      'fr-FR': 'https://publimatik.com/fr',
      'en-US': 'https://publimatik.com/en',
    },
  },
  category: 'business',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang='fr' suppressHydrationWarning>
      <head>
        {/* Optimisations SEO supplémentaires */}
        <link rel='icon' href='/favicon.ico' sizes='any' />
        <link rel='icon' href='/icon.svg' type='image/svg+xml' />
        <link rel='apple-touch-icon' href='/apple-touch-icon.png' />
        <meta name='theme-color' content='#2563eb' />
        <meta name='msapplication-TileColor' content='#2563eb' />
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
