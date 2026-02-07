'use client'

import React, { useState, useEffect, useCallback, createContext, useContext } from 'react'
import { getSafeStorage } from '@/lib/safeStorage'
import fr from '@/messages/fr.json'
import en from '@/messages/en.json'

export type Locale = 'en' | 'fr'

export const defaultLocale: Locale = 'en'
const DICTS: Record<Locale, any> = { en, fr }

// Context pour partager la langue globalement
interface GlobalLocaleContextType {
  locale: Locale
  setLocale: (locale: Locale) => Promise<void>
  t: (key: string, fallback?: string, params?: Record<string, any>) => string
  isInitialized: boolean
  userLanguage: Locale | null
}

const GlobalLocaleContext = createContext<GlobalLocaleContextType | null>(null)

// État global partagé (singleton pattern)
class GlobalLocaleState {
  private static instance: GlobalLocaleState
  private listeners: Set<() => void> = new Set()
  
  public locale: Locale = defaultLocale
  public messages: any = DICTS[defaultLocale]
  public isInitialized: boolean = false
  public userLanguage: Locale | null = null

  static getInstance(): GlobalLocaleState {
    if (!GlobalLocaleState.instance) {
      GlobalLocaleState.instance = new GlobalLocaleState()
    }
    return GlobalLocaleState.instance
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private notify() {
    this.listeners.forEach(listener => listener())
  }

  async setLocale(newLocale: Locale) {
    console.log(`[GlobalLocale] Changement vers: ${newLocale}`)
    
    this.locale = newLocale
    this.messages = DICTS[newLocale] || DICTS[defaultLocale]
    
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
      console.log(`[GlobalLocale] Sauvé dans l'API: ${newLocale}`)
    } catch (err) {
      console.warn("Impossible de sauvegarder dans l'API:", err)
    }

    this.notify()
  }

  async initialize() {
    if (this.isInitialized) return

    try {
      console.log('[GlobalLocale] Initialisation...')
      
      // 1. Essayer l'API
      let apiLanguage: Locale | null = null
      try {
        const response = await fetch('/api/users/me/preferences')
        if (response.ok) {
          const data = await response.json()
          if (data.language && (data.language === 'en' || data.language === 'fr')) {
            apiLanguage = data.language
            this.userLanguage = data.language
          }
        }
      } catch (err) {
        console.warn("API langue non disponible:", err)
      }

      // 2. Ordre de priorité
      if (apiLanguage) {
        this.locale = apiLanguage
        console.log(`[GlobalLocale] Langue API: ${apiLanguage}`)
      } else {
        const storage = getSafeStorage()
        const saved = storage.getItem('preferred-locale') as Locale
        if (saved && (saved === 'en' || saved === 'fr')) {
          this.locale = saved
          console.log(`[GlobalLocale] Langue localStorage: ${saved}`)
        } else {
          this.locale = defaultLocale
          console.log(`[GlobalLocale] Langue par défaut: ${defaultLocale}`)
        }
      }

      this.messages = DICTS[this.locale]
      
    } catch (err) {
      console.error("Erreur initialisation locale:", err)
      this.locale = defaultLocale
      this.messages = DICTS[defaultLocale]
    } finally {
      this.isInitialized = true
      this.notify()
    }
  }

  t(key: string, fallback?: string, params?: Record<string, any>): string {
    const keys = key.split('.')
    let value: any = this.messages

    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k]
      } else {
        value = undefined
        break
      }
    }

    let result = (typeof value === 'string' ? value : fallback || key) as string

    // Remplacer les paramètres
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
}

// Hook global unique
export function useGlobalLocale(): GlobalLocaleContextType {
  const globalState = GlobalLocaleState.getInstance()
  const [, forceUpdate] = useState({})

  const rerender = useCallback(() => {
    forceUpdate({})
  }, [])

  useEffect(() => {
    const unsubscribe = globalState.subscribe(rerender)
    
    // Initialiser une seule fois
    globalState.initialize()
    
    return unsubscribe
  }, [rerender])

  const setLocale = useCallback(async (newLocale: Locale) => {
    await globalState.setLocale(newLocale)
  }, [])

  const t = useCallback((key: string, fallback?: string, params?: Record<string, any>) => {
    return globalState.t(key, fallback, params)
  }, [])

  return {
    locale: globalState.locale,
    setLocale,
    t,
    isInitialized: globalState.isInitialized,
    userLanguage: globalState.userLanguage,
  }
}

// Provider pour React Context (optionnel, pour compatibilité)
export function GlobalLocaleProvider({ children }: { children: React.ReactNode }) {
  const localeData = useGlobalLocale()

  return (
    <GlobalLocaleContext.Provider value={localeData}>
      {children}
    </GlobalLocaleContext.Provider>
  )
}

// Hook pour utiliser le contexte
export function useGlobalLocaleContext(): GlobalLocaleContextType {
  const context = useContext(GlobalLocaleContext)
  if (!context) {
    // Si pas de contexte, utiliser le hook direct
    return useGlobalLocale()
  }
  return context
}
