'use client'

import { useState, useEffect } from 'react'
import { getSafeStorage } from '@/lib/safeStorage'
import fr from '@/messages/fr.json'
import en from '@/messages/en.json'

export type Locale = 'en' | 'fr'

export const defaultLocale: Locale = 'en'

const DICTS: Record<Locale, any> = { en, fr }

// Simple hook pour gérer la locale
export function useLocale() {
  const [locale, setCurrentLocale] = useState<Locale>(defaultLocale)
  const [messages, setMessages] = useState<any>(DICTS[defaultLocale])
  const [isInitialized, setIsInitialized] = useState(false)
  const [userLanguage, setUserLanguage] = useState<Locale | null>(null)

  const setLocale = async (newLocale: Locale) => {
    setCurrentLocale(newLocale)
    setMessages(DICTS[newLocale] || DICTS[defaultLocale])
    
    // Sauvegarder localement
    const storage = getSafeStorage()
    storage.setItem('preferred-locale', newLocale)

    // Sauvegarder dans l'API
    try {
      await fetch('/api/users/me/preferences', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ language: newLocale }),
      })
      console.log(`[useLocale] Langue sauvegardée dans l'API: ${newLocale}`)
    } catch (err) {
      console.warn("Impossible de sauvegarder dans l'API:", err)
    }
  }

  useEffect(() => {
    const initializeLocale = async () => {
      try {
        // 1. Essayer de récupérer la langue depuis l'API utilisateur
        let apiLanguage: Locale | null = null

        try {
          const response = await fetch('/api/users/me/preferences')
          if (response.ok) {
            const data = await response.json()
            if (
              data.language &&
              (data.language === 'en' || data.language === 'fr')
            ) {
              apiLanguage = data.language
              setUserLanguage(data.language)
            }
          }
        } catch (err) {
          console.warn("Impossible de récupérer la langue depuis l'API:", err)
        }

        // 2. Si l'API retourne une langue, l'utiliser
        if (apiLanguage) {
          setCurrentLocale(apiLanguage)
          setMessages(DICTS[apiLanguage])
          console.log(`[useLocale] Langue utilisateur depuis l'API: ${apiLanguage}`)
        } else {
          // 3. Sinon, utiliser la langue sauvegardée localement
          const storage = getSafeStorage()
          const saved = storage.getItem('preferred-locale') as Locale
          if (saved && (saved === 'en' || saved === 'fr')) {
            setCurrentLocale(saved)
            setMessages(DICTS[saved])
            console.log(`[useLocale] Langue sauvegardée utilisée: ${saved}`)
          } else {
            // 4. Par défaut, utiliser l'anglais
            setCurrentLocale(defaultLocale)
            setMessages(DICTS[defaultLocale])
            console.log(`[useLocale] Langue par défaut utilisée: ${defaultLocale}`)
          }
        }
      } catch (err) {
        console.error("Erreur lors de l'initialisation de la locale:", err)
        // En cas d'erreur, utiliser l'anglais
        setCurrentLocale(defaultLocale)
        setMessages(DICTS[defaultLocale])
      } finally {
        setIsInitialized(true)
      }
    }

    initializeLocale()
  }, [])

  const t = (
    key: string,
    defaultValue?: string,
    params?: Record<string, any>
  ) => {
    const keys = key.split('.')
    let value: any = messages

    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k]
      } else {
        value = undefined
        break
      }
    }

    let result = (
      typeof value === 'string' ? value : defaultValue || key
    ) as string

    // Remplacer les paramètres dans la chaîne
    if (params) {
      Object.keys(params).forEach(param => {
        result = result.replace(
          new RegExp(`\\{${param}\\}`, 'g'),
          String(params[param])
        )
      })
    }

    return result
  }

  const ready = isInitialized && !!messages && Object.keys(messages || {}).length > 0

  return {
    locale,
    setLocale,
    messages,
    t,
    ready,
    isInitialized,
    userLanguage,
  }
}

// Hook de compatibilité pour useTranslations
export function useTranslations(namespace?: string) {
  const { t } = useLocale()

  return (key: string, params?: Record<string, any>) => {
    const fullKey = namespace ? `${namespace}.${key}` : key
    return t(fullKey, fullKey, params)
  }
}
