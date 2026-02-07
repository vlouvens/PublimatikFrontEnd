/**
 * Hook d'authentification moderne avec client API sécurisé
 *
 * Principes appliqués:
 * - Single Responsibility: Gestion centralisée de l'auth
 * - KISS: Interface simple et claire
 * - Type Safety: Validation TypeScript stricte
 */

'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api-client'
import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
  ApiError,
} from '@/types/api-auth'

// ========================================
// HOOK PRINCIPAL D'AUTHENTIFICATION
// ========================================

interface UseAuthReturn {
  user: AuthUser | null
  loading: boolean
  error: string | null
  isAuthenticated: boolean
  login: (credentials: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => Promise<void>
  logoutAll: () => Promise<void>
  refreshAuth: () => Promise<void>
  clearError: () => void
}

interface UseAuthOptions {
  redirectOnAuth?: string
  redirectOnLogout?: string
  autoCheck?: boolean
}

/**
 * Hook principal d'authentification
 * Gère l'état utilisateur et les opérations d'auth
 */
export function useAuthState(options: UseAuthOptions = {}): UseAuthReturn {
  const {
    redirectOnAuth = '/dashboard',
    redirectOnLogout = '/',
    autoCheck = true,
  } = options

  // ========================================
  // ÉTAT LOCAL
  // ========================================

  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(autoCheck)
  const [error, setError] = useState<string | null>(null)

  const router = useRouter()

  // ========================================
  // ÉTAT DÉRIVÉ
  // ========================================

  const isAuthenticated = useMemo(() => user !== null, [user])

  // ========================================
  // HANDLERS
  // ========================================

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const handleError = useCallback((err: unknown) => {
    const apiError = err as ApiError
    const errorMessage = apiError.message || 'Une erreur est survenue'
    setError(errorMessage)

    // Log sécurisé en développement
    if (process.env.NODE_ENV === 'development') {
      console.error('[Auth Error]', {
        message: errorMessage,
        status: apiError.status,
      })
    }
  }, [])

  // ========================================
  // MÉTHODES D'AUTHENTIFICATION
  // ========================================

  const checkAuth = useCallback(async () => {
    if (!autoCheck) return

    try {
      setLoading(true)
      clearError()

      const userData = await apiClient.getCurrentUser()
      setUser(userData)
    } catch (err: unknown) {
      const apiError = err as ApiError
      // Ne pas traiter 401 comme une erreur (utilisateur non connecté)
      if (apiError.status !== 401) {
        handleError(err)
      }
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [autoCheck, clearError, handleError])

  const login = useCallback(
    async (credentials: LoginRequest) => {
      try {
        setLoading(true)
        clearError()

        const response = await apiClient.login(credentials)
        setUser(response.user)

        // Redirection après connexion réussie
        // Récupérer le paramètre redirect depuis l'URL côté client
        const redirectParam =
          typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('redirect')
            : null
        const redirectUrl = redirectParam || redirectOnAuth

        router.push(redirectUrl)
      } catch (err: unknown) {
        handleError(err)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [clearError, handleError, router, redirectOnAuth]
  )

  const register = useCallback(
    async (data: RegisterRequest) => {
      try {
        setLoading(true)
        clearError()

        const response = await apiClient.register(data)
        setUser(response.user)

        router.push(redirectOnAuth)
      } catch (err: unknown) {
        handleError(err)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [clearError, handleError, router, redirectOnAuth]
  )

  const logout = useCallback(async () => {
    try {
      setLoading(true)

      // Appel API (non-bloquant)
      await apiClient.logout().catch(err => {
        console.warn('[Auth] Logout API error:', err)
      })
    } finally {
      // Nettoyage local toujours exécuté
      setUser(null)
      clearError()
      setLoading(false)

      // Nettoyage localStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user-preferences')
      }

      router.push(redirectOnLogout)
    }
  }, [clearError, router, redirectOnLogout])

  const logoutAll = useCallback(async () => {
    try {
      setLoading(true)
      clearError()

      await apiClient.logoutAll()
    } catch (err: unknown) {
      handleError(err)
      throw err
    } finally {
      setUser(null)
      setLoading(false)

      if (typeof window !== 'undefined') {
        localStorage.clear()
      }

      router.push(redirectOnLogout)
    }
  }, [clearError, handleError, router, redirectOnLogout])

  const refreshAuth = useCallback(async () => {
    try {
      setLoading(true)
      clearError()

      const response = await apiClient.refreshToken()
      setUser(response.user)
    } catch (err: unknown) {
      handleError(err)
      setUser(null)
      throw err
    } finally {
      setLoading(false)
    }
  }, [clearError, handleError])

  // ========================================
  // EFFETS
  // ========================================

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  // Refresh automatique lors du retour sur l'onglet
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isAuthenticated) {
        checkAuth()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [checkAuth, isAuthenticated])

  // ========================================
  // RETOUR
  // ========================================

  return {
    user,
    loading,
    error,
    isAuthenticated,
    login,
    register,
    logout,
    logoutAll,
    refreshAuth,
    clearError,
  }
}

// ========================================
// HOOKS UTILITAIRES
// ========================================

/**
 * Hook pour vérifier les rôles utilisateur
 */
export function useAuthRole(user: AuthUser | null) {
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
 * Hook pour redirection automatique si non connecté
 */
export function useRequireAuth(redirectTo = '/login') {
  const { user, loading } = useAuthState({ autoCheck: true })
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push(redirectTo)
    }
  }, [user, loading, router, redirectTo])

  return { user, loading, isAuthenticated: !!user }
}
