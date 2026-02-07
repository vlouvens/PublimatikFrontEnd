/**
 * Hook d'authentification avancé avec intégration API moderne
 *
 * Principes appliqués:
 * - Single Responsibility: Gestion centralisée de l'auth
 * - Open/Closed: Extensible via des callbacks
 * - Dependency Inversion: Utilise l'ApiClient en abstraction
 * - Interface Segregation: API claire et cohérente
 *
 * Fonctionnalités:
 * - Gestion automatique de l'état utilisateur
 * - Synchronisation avec les cookies HTTPOnly
 * - Gestion avancée des erreurs
 * - États de chargement optimisés
 * - Callbacks personnalisables
 */

'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
  useMemo,
} from 'react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api-client'
import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
  ApiError,
  AuthContextType,
} from '@/types/api-auth'

// ========================================
// CONTEXT DE L'AUTHENTIFICATION
// ========================================

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ========================================
// INTERFACES AVANCÉES
// ========================================

interface AuthProviderOptions {
  autoCheckAuth?: boolean
  redirectOnAuth?: string
  redirectOnLogout?: string
  onAuthStateChange?: (user: AuthUser | null) => void
  onError?: (error: ApiError) => void
}

interface AuthProviderProps {
  children: ReactNode
  options?: AuthProviderOptions
}

// ========================================
// PROVIDER D'AUTHENTIFICATION
// ========================================

/**
 * Provider d'authentification avec gestion d'état avancée
 * Implémente les meilleures pratiques React et sécurité
 */
export function AuthProvider({ children, options = {} }: AuthProviderProps) {
  const {
    autoCheckAuth = true,
    redirectOnAuth = '/dashboard',
    redirectOnLogout = '/',
    onAuthStateChange,
    onError,
  } = options

  // ========================================
  // ÉTAT LOCAL
  // ========================================

  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(autoCheckAuth)
  const [error, setError] = useState<string | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)

  const router = useRouter()

  // ========================================
  // ÉTAT DÉRIVÉ MÉMORISÉ
  // ========================================

  const isAuthenticated = useMemo(() => user !== null, [user])

  const userRole = useMemo(() => user?.role || null, [user])

  const isAdmin = useMemo(
    () => userRole === 'Admin' || userRole === 'SuperAdmin',
    [userRole]
  )

  // ========================================
  // HANDLERS INTERNES
  // ========================================

  /**
   * Met à jour l'état utilisateur avec callbacks
   */
  const updateUserState = useCallback(
    (newUser: AuthUser | null) => {
      setUser(newUser)
      onAuthStateChange?.(newUser)

      // Log sécurisé des changements d'état
      if (process.env.NODE_ENV === 'development') {
        console.info(
          '[Auth] State change:',
          newUser ? `User ${newUser.email} authenticated` : 'User logged out'
        )
      }
    },
    [onAuthStateChange]
  )

  /**
   * Gère les erreurs avec logging sécurisé
   */
  const handleError = useCallback(
    (err: unknown) => {
      const apiError = err as ApiError
      const errorMessage = apiError.message || 'Une erreur est survenue'

      setError(errorMessage)
      onError?.(apiError)

      // Log sécurisé (sans données sensibles)
      if (process.env.NODE_ENV === 'development') {
        console.error('[Auth] Error:', {
          message: errorMessage,
          status: apiError.status,
        })
      }
    },
    [onError]
  )

  /**
   * Nettoie l'état d'erreur
   */
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // ========================================
  // MÉTHODES D'AUTHENTIFICATION
  // ========================================

  /**
   * Vérification de l'état d'authentification
   * Appelée au montage et lors des changements de session
   */
  const checkAuth = useCallback(async () => {
    if (!autoCheckAuth) return

    try {
      setLoading(true)
      clearError()

      const userData = await apiClient.getCurrentUser()
      updateUserState(userData)
    } catch (err: unknown) {
      // Ne pas traiter 401 comme une erreur (utilisateur non connecté)
      const apiError = err as ApiError
      if (apiError.status !== 401) {
        handleError(err)
      }
      updateUserState(null)
    } finally {
      setLoading(false)
      setIsInitialized(true)
    }
  }, [autoCheckAuth, clearError, updateUserState, handleError])

  /**
   * Connexion utilisateur
   */
  const login = useCallback(
    async (credentials: LoginRequest) => {
      try {
        setLoading(true)
        clearError()

        const response = await apiClient.login(credentials)
        updateUserState(response.user)

        // Redirection automatique après connexion réussie
        const redirectUrl = (router as any).query?.redirect || redirectOnAuth
        router.push(redirectUrl)
      } catch (err: unknown) {
        handleError(err)
        throw err // Re-lancer pour permettre la gestion dans les composants
      } finally {
        setLoading(false)
      }
    },
    [clearError, updateUserState, handleError, router, redirectOnAuth]
  )

  /**
   * Inscription utilisateur
   */
  const register = useCallback(
    async (data: RegisterRequest) => {
      try {
        setLoading(true)
        clearError()

        const response = await apiClient.register(data)
        updateUserState(response.user)

        // Redirection automatique après inscription réussie
        router.push(redirectOnAuth)
      } catch (err: unknown) {
        handleError(err)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [clearError, updateUserState, handleError, router, redirectOnAuth]
  )

  /**
   * Déconnexion utilisateur
   */
  const logout = useCallback(async () => {
    try {
      setLoading(true)

      // Appel API de déconnexion (non-bloquant)
      await apiClient.logout().catch(err => {
        // Log l'erreur mais continue la déconnexion locale
        console.warn('[Auth] Logout API error:', err)
      })
    } catch (err: unknown) {
      // En cas d'erreur, on procède quand même à la déconnexion locale
      console.warn('[Auth] Logout error, proceeding with local cleanup')
    } finally {
      // Nettoyage local toujours exécuté
      updateUserState(null)
      clearError()
      setLoading(false)

      // Nettoyage additionnel du localStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user-preferences')
        localStorage.removeItem('theme')
      }

      // Redirection
      router.push(redirectOnLogout)
    }
  }, [updateUserState, clearError, router, redirectOnLogout])

  /**
   * Déconnexion de toutes les sessions
   */
  const logoutAll = useCallback(async () => {
    try {
      setLoading(true)
      clearError()

      await apiClient.logoutAll()
    } catch (err: unknown) {
      handleError(err)
      throw err
    } finally {
      updateUserState(null)
      setLoading(false)

      // Nettoyage complet
      if (typeof window !== 'undefined') {
        localStorage.clear()
      }

      router.push(redirectOnLogout)
    }
  }, [clearError, handleError, updateUserState, router, redirectOnLogout])

  /**
   * Refresh manuel de l'authentification
   */
  const refreshAuth = useCallback(async () => {
    try {
      setLoading(true)
      clearError()

      const response = await apiClient.refreshToken()
      updateUserState(response.user)
    } catch (err: unknown) {
      handleError(err)
      updateUserState(null)
      throw err
    } finally {
      setLoading(false)
    }
  }, [clearError, handleError, updateUserState])

  // ========================================
  // EFFETS
  // ========================================

  /**
   * Vérification initiale de l'authentification
   */
  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  /**
   * Écoute des changements de visibilité pour refresh automatique
   */
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isAuthenticated) {
        // Refresh silencieux lors du retour sur l'onglet
        checkAuth()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [checkAuth, isAuthenticated])

  // ========================================
  // RENDU
  // ========================================

  const contextValue: AuthContextType = useMemo(
    () => ({
      user,
      loading,
      error,
      login,
      register,
      logout,
      logoutAll,
      refreshAuth,
      clearError,
      isAuthenticated,
    }),
    [
      user,
      loading,
      error,
      login,
      register,
      logout,
      logoutAll,
      refreshAuth,
      clearError,
      isAuthenticated,
    ]
  )

  // Affichage de chargement pendant l'initialisation sera géré par le composant parent
  return { contextValue, isInitialized }
}

// ========================================
// HOOK PUBLIC
// ========================================

/**
 * Hook pour utiliser l'authentification
 * Garantit que le hook est utilisé dans le bon contexte
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error(
      'useAuth must be used within an AuthProvider. ' +
        'Make sure to wrap your component tree with <AuthProvider>.'
    )
  }

  return context
}

// ========================================
// HOOKS UTILITAIRES
// ========================================

/**
 * Hook pour vérifier les rôles utilisateur
 */
export function useAuthRole() {
  const { user } = useAuth()

  return useMemo(
    () => ({
      role: user?.role || null,
      isUser: user?.role === 'User',
      isAdmin: user?.role === 'Admin',
      isSuperAdmin: user?.role === 'SuperAdmin',
      hasRole: (role: string) => user?.role === role,
      hasAnyRole: (roles: string[]) =>
        user?.role ? roles.includes(user.role) : false,
    }),
    [user?.role]
  )
}

/**
 * Hook pour vérifier si l'utilisateur est connecté
 * Avec callback optionnel de redirection
 */
export function useRequireAuth(redirectTo = '/login') {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push(redirectTo)
    }
  }, [user, loading, router, redirectTo])

  return { user, loading, isAuthenticated: !!user }
}
