'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { secureAuthService } from '@/lib/secureAuth'

export interface User {
  id: string
  email: string
  role: string
}

export interface SecureAuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

export interface SecureAuthContextType extends SecureAuthState {
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshAuth: () => Promise<void>
}

const SecureAuthContext = createContext<SecureAuthContextType | null>(null)

export const useSecureAuth = () => {
  const context = useContext(SecureAuthContext)
  if (!context) {
    throw new Error('useSecureAuth must be used within a SecureAuthProvider')
  }
  return context
}

export const SecureAuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [authState, setAuthState] = useState<SecureAuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  })

  // Vérification de l'authentification au chargement
  useEffect(() => {
    const initAuth = async () => {
      try {
        console.log('🔄 SecureAuthContext.initAuth - Vérification initiale...')

        // Au lieu d'utiliser refreshToken, vérifier juste si on a un token valide
        const hasToken = secureAuthService.isAuthenticated()
        console.log('🔍 Token présent:', hasToken)

        if (hasToken) {
          // Simuler un utilisateur connecté car on a un token
          // En production, on pourrait faire un appel à /me ou /profile
          console.log('✅ Token trouvé, utilisateur considéré comme connecté')
          setAuthState({
            user: { id: '1', email: 'user@example.com', role: 'user' }, // Données temporaires
            isAuthenticated: true,
            isLoading: false,
          })
        } else {
          console.log('❌ Aucun token trouvé, utilisateur non connecté')
          setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          })
        }
      } catch (error) {
        console.warn('❌ Erreur lors de la vérification initiale:', error)
        setAuthState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        })
      }
    }

    initAuth()
  }, [])

  const login = async (email: string, password: string) => {
    console.log('🔄 SecureAuthContext.login - Début de connexion:', email)
    setAuthState(prev => ({ ...prev, isLoading: true }))

    try {
      const result = await secureAuthService.login(email, password)
      console.log('📄 Résultat du service:', {
        success: result.success,
        hasUser: !!result.user,
        userEmail: result.user?.email,
        hasToken: !!result.user,
      })

      if (result.success && result.user) {
        console.log(
          '✅ Mise à jour du contexte avec utilisateur:',
          result.user.email
        )
        setAuthState({
          user: result.user,
          isAuthenticated: true,
          isLoading: false,
        })
        console.log('🎯 Contexte mis à jour, isAuthenticated = true')
      } else {
        console.warn(
          "❌ Connexion échouée - Service n'a pas retourné user ou success=false"
        )
        throw new Error(result.error || result.message || 'Erreur de connexion')
      }
    } catch (error) {
      console.error('🚨 Erreur dans le contexte de connexion:', error)
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      })
      throw error
    }
  }

  const logout = async () => {
    setAuthState(prev => ({ ...prev, isLoading: true }))

    try {
      await secureAuthService.logout()
    } catch (error) {
      console.warn('Erreur lors de la déconnexion:', error)
    } finally {
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      })
    }
  }

  const refreshAuth = async () => {
    try {
      console.log('🔄 SecureAuthContext.refreshAuth - Tentative de refresh...')

      // Comme l'endpoint refresh n'existe pas, on vérifie juste si on a toujours un token
      const hasToken = secureAuthService.isAuthenticated()

      if (hasToken) {
        console.log('✅ Token toujours présent, maintien de la session')
        // Le token est toujours là, on garde l'état actuel
        return
      } else {
        console.log('❌ Token expiré ou supprimé, déconnexion')
        throw new Error('Token non disponible')
      }
    } catch (error) {
      console.warn('❌ Erreur lors du rafraîchissement:', error)
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      })
      // Optionnel : rediriger vers login si nécessaire
    }
  }

  const value: SecureAuthContextType = {
    ...authState,
    login,
    logout,
    refreshAuth,
  }

  return (
    <SecureAuthContext.Provider value={value}>
      {children}
    </SecureAuthContext.Provider>
  )
}
