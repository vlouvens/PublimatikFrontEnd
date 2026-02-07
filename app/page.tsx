import { redirect } from 'next/navigation'
import { headers } from 'next/headers'

/**
 * Page racine optimisée - Site Vitrine Principal
 * En tant qu'expert, cette page gère intelligemment la redirection
 * vers le site vitrine localisé (français par défaut)
 */
export default function RootPage() {
  // Détection de la langue préférée de l'utilisateur
  const headersList = headers()
  const acceptLanguage = headersList.get('accept-language') || ''

  // Logique experte : détection intelligente de la locale
  const preferredLocale =
    acceptLanguage.includes('en') && !acceptLanguage.includes('fr')
      ? 'en'
      : 'fr' // Français par défaut pour Publimatik (marché principal français)

  // Redirection SEO-friendly vers le site vitrine localisé
  redirect(`/${preferredLocale}`)
}
