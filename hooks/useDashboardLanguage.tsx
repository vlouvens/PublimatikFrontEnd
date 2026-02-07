import {
  useState,
  useEffect,
  createContext,
  useContext,
  ReactNode,
} from 'react'
import { usePathname } from 'next/navigation'

interface DashboardLanguageContext {
  currentLanguage: string
  setCurrentLanguage: (lang: string) => void
  t: (key: string, fallback?: string) => string
}

// Traductions simples pour le dashboard
const translations = {
  fr: {
    'dashboard.title': 'Tableau de bord',
    'dashboard.welcome': 'Bienvenue',
    'dashboard.stats': 'Statistiques',
    'dashboard.posts': 'Publications',
    'dashboard.calendar': 'Calendrier',
    'dashboard.ideas': 'Idées',
    'dashboard.settings': 'Paramètres',
  },
  en: {
    'dashboard.title': 'Dashboard',
    'dashboard.welcome': 'Welcome',
    'dashboard.stats': 'Statistics',
    'dashboard.posts': 'Posts',
    'dashboard.calendar': 'Calendar',
    'dashboard.ideas': 'Ideas',
    'dashboard.settings': 'Settings',
  },
}

// Créer le contexte
const DashboardLanguageContextObj =
  createContext<DashboardLanguageContext | null>(null)

// Provider
interface DashboardLanguageProviderProps {
  children: ReactNode
}

export function DashboardLanguageProvider({
  children,
}: DashboardLanguageProviderProps) {
  const pathname = usePathname()
  const [currentLanguage, setCurrentLanguage] = useState('fr')

  useEffect(() => {
    // Extraire la langue de l'URL si présente
    const langMatch = pathname.match(/^\/([a-z]{2})\//)
    if (langMatch) {
      setCurrentLanguage(langMatch[1])
    }
  }, [pathname])

  const t = (key: string, fallback?: string): string => {
    const langTranslations =
      translations[currentLanguage as keyof typeof translations] ||
      translations.fr
    return (
      langTranslations[key as keyof typeof langTranslations] || fallback || key
    )
  }

  const value: DashboardLanguageContext = {
    currentLanguage,
    setCurrentLanguage,
    t,
  }

  return (
    <DashboardLanguageContextObj.Provider value={value}>
      {children}
    </DashboardLanguageContextObj.Provider>
  )
}

export function useDashboardLanguage(): DashboardLanguageContext {
  const context = useContext(DashboardLanguageContextObj)
  if (!context) {
    throw new Error(
      'useDashboardLanguage must be used within a DashboardLanguageProvider'
    )
  }
  return context
}
