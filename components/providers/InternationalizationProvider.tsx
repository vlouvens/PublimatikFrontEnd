'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import {
  useInternationalization,
  type Locale,
} from '@/hooks/useInternationalization'
import { getSafeStorage } from '@/lib/safeStorage'

// Interface du contexte d'internationalisation
interface InternationalizationContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string, fallback?: string) => string
  tf: (
    key: string,
    params?: Record<string, string | number>,
    fallback?: string
  ) => string
  loading: boolean
  error: string | null
  refreshTranslations: () => Promise<void>
  isDynamicTextLoaded: boolean
  userLanguage: Locale | null
}

// Créer le contexte
const InternationalizationContext =
  createContext<InternationalizationContextType | null>(null)

// Props du provider
interface InternationalizationProviderProps {
  children: React.ReactNode
  defaultLocale?: Locale
}

// Provider du contexte d'internationalisation
export const InternationalizationProvider: React.FC<
  InternationalizationProviderProps
> = ({ children, defaultLocale = 'en' }) => {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale)
  const {
    locale: hookLocale,
    setLocale: setLocaleFromHook,
    t,
    tf,
    loading,
    error,
    loadDynamicTexts,
    dynamicTexts,
    userLanguage: hookUserLanguage,
  } = useInternationalization()

  // Synchroniser la locale avec le hook useInternationalization
  useEffect(() => {
    if (hookLocale && hookLocale !== locale) {
      setLocaleState(hookLocale)
    }
  }, [hookLocale, locale])

  // Fonction pour changer la locale
  const setLocale = async (newLocale: Locale) => {
    setLocaleState(newLocale)
    await setLocaleFromHook(newLocale)
  }

  // Fonction pour actualiser les traductions
  const refreshTranslations = async () => {
    await loadDynamicTexts()
  }

  // Vérifier si les textes dynamiques sont chargés
  const isDynamicTextLoaded = !loading && dynamicTexts.length > 0

  const value: InternationalizationContextType = {
    locale,
    setLocale,
    t,
    tf,
    loading,
    error,
    refreshTranslations,
    isDynamicTextLoaded,
    userLanguage: hookUserLanguage,
  }

  return (
    <InternationalizationContext.Provider value={value}>
      {children}
    </InternationalizationContext.Provider>
  )
}

// Hook pour utiliser le contexte d'internationalisation
export const useI18nContext = (): InternationalizationContextType => {
  const context = useContext(InternationalizationContext)

  if (!context) {
    throw new Error(
      'useI18nContext must be used within an InternationalizationProvider'
    )
  }

  return context
}

// Hook simplifié pour juste obtenir les traductions
export const useI18n = () => {
  const { t, tf, locale } = useI18nContext()
  return { t, tf, locale }
}

// Composant HOC pour enrober les composants avec l'internationalisation
export function withI18n<P extends object>(Component: React.ComponentType<P>) {
  return function WrappedComponent(props: P) {
    return (
      <InternationalizationProvider>
        <Component {...props} />
      </InternationalizationProvider>
    )
  }
}

// Composant pour afficher un texte traduit directement
export const T: React.FC<{
  k: string // key
  fallback?: string
  params?: Record<string, string | number>
  className?: string
  component?: keyof JSX.IntrinsicElements
}> = ({ k, fallback, params, className, component = 'span' }) => {
  const { t, tf } = useI18n()

  const text = params ? tf(k, params, fallback) : t(k, fallback)

  return React.createElement(component, { className }, text)
}

// Composant pour gérer le chargement des traductions
export const I18nLoader: React.FC<{
  children: React.ReactNode
  loadingComponent?: React.ReactNode
  errorComponent?: React.ReactNode
}> = ({ children, loadingComponent, errorComponent }) => {
  const { loading, error } = useI18nContext()

  if (loading) {
    return (
      loadingComponent || (
        <div className='flex items-center justify-center p-4'>
          <div className='animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600'></div>
          <span className='ml-2'>Chargement des traductions...</span>
        </div>
      )
    )
  }

  if (error) {
    return (
      errorComponent || (
        <div className='p-4 text-red-600 bg-red-50 rounded-lg border border-red-200'>
          Erreur lors du chargement des traductions: {error}
        </div>
      )
    )
  }

  return <>{children}</>
}

// Hook pour la direction du texte (pour les langues RTL)
export const useTextDirection = () => {
  const { locale } = useI18nContext()

  // Pour l'instant, toutes nos langues sont LTR
  // Ajouter ici la logique pour les langues RTL si nécessaire
  const isRTL = false // locale === 'ar' || locale === 'he'

  return {
    dir: isRTL ? 'rtl' : 'ltr',
    isRTL,
    textAlign: isRTL ? 'right' : 'left',
  }
}
