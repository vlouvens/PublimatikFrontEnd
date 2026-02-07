'use client'

import { useLocale } from '@/hooks/useLocale'
import { generateSEOMetadata, siteVitrineMeta } from '@/lib/seo-config'

interface SEOPageProps {
  pageName: keyof typeof siteVitrineMeta.fr
  customTitle?: string
  customDescription?: string
  customKeywords?: string[]
  path?: string
}

/**
 * Composant SEO expert pour optimiser chaque page du site vitrine
 * Utilise la configuration SEO centralisée et s'adapte à la locale
 */
export function SEOPage({
  pageName,
  customTitle,
  customDescription,
  customKeywords = [],
  path = '',
}: SEOPageProps) {
  const locale = useLocale()

  // Récupération des métadonnées selon la locale
  const metaData =
    siteVitrineMeta[locale]?.[pageName] || siteVitrineMeta.fr[pageName]

  const title = customTitle || metaData.title
  const description = customDescription || metaData.description
  const keywords = [...metaData.keywords, ...customKeywords]

  // Génération des métadonnées optimisées
  const metadata = generateSEOMetadata({
    title,
    description,
    locale,
    path,
    keywords,
  })

  return (
    <>
      <title>{metadata.title}</title>
      <meta name='description' content={metadata.description} />
      <meta name='keywords' content={metadata.keywords?.join(', ')} />

      {/* Open Graph */}
      <meta property='og:title' content={metadata.openGraph?.title} />
      <meta
        property='og:description'
        content={metadata.openGraph?.description}
      />
      <meta property='og:url' content={metadata.openGraph?.url} />
      <meta property='og:site_name' content={metadata.openGraph?.siteName} />
      <meta property='og:locale' content={metadata.openGraph?.locale} />
      <meta property='og:type' content={metadata.openGraph?.type} />
      {metadata.openGraph?.images?.[0] && (
        <>
          <meta
            property='og:image'
            content={metadata.openGraph.images[0].url}
          />
          <meta
            property='og:image:width'
            content={metadata.openGraph.images[0].width?.toString()}
          />
          <meta
            property='og:image:height'
            content={metadata.openGraph.images[0].height?.toString()}
          />
          <meta
            property='og:image:alt'
            content={metadata.openGraph.images[0].alt}
          />
        </>
      )}

      {/* Twitter Card */}
      <meta name='twitter:card' content={metadata.twitter?.card} />
      <meta name='twitter:title' content={metadata.twitter?.title} />
      <meta
        name='twitter:description'
        content={metadata.twitter?.description}
      />
      {metadata.twitter?.images?.[0] && (
        <meta name='twitter:image' content={metadata.twitter.images[0]} />
      )}

      {/* Canonical URL */}
      <link rel='canonical' href={metadata.alternates?.canonical} />

      {/* Alternate Languages */}
      {metadata.alternates?.languages &&
        Object.entries(metadata.alternates.languages).map(([lang, url]) => (
          <link key={lang} rel='alternate' hrefLang={lang} href={url} />
        ))}
    </>
  )
}

/**
 * Hook pour récupérer les métadonnées SEO d'une page
 * Utile pour les pages qui ont besoin d'accéder aux métadonnées programmatiquement
 */
export function useSEOMetadata(pageName: keyof typeof siteVitrineMeta.fr) {
  const locale = useLocale()
  const metaData =
    siteVitrineMeta[locale]?.[pageName] || siteVitrineMeta.fr[pageName]

  return {
    title: metaData.title,
    description: metaData.description,
    keywords: metaData.keywords,
    generateMetadata: (customProps?: Partial<SEOPageProps>) =>
      generateSEOMetadata({
        title: customProps?.customTitle || metaData.title,
        description: customProps?.customDescription || metaData.description,
        locale,
        path: customProps?.path || '',
        keywords: [
          ...metaData.keywords,
          ...(customProps?.customKeywords || []),
        ],
      }),
  }
}
