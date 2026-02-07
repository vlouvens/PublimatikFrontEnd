/**
 * Provider d'authentification moderne avec intégration API
 *
 * Utilise le client API moderne pour l'authentification avec cookies HTTPOnly
 */

'use client'

import React, { createContext, useContext } from 'react'
import { useAuthState, useAuthRole } from '@/hooks/useAuthState'
import type { AuthUser } from '@/types/api-auth'

// ========================================
// CONTEXT ET TYPES
// ========================================

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  error: string | null
  isAuthenticated: boolean
  login: (credentials: any) => Promise<void>
  register: (data: any) => Promise<void>
  logout: () => Promise<void>
  logoutAll: () => Promise<void>
  refreshAuth: () => Promise<void>
  clearError: () => void
  userRole: ReturnType<typeof useAuthRole>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ========================================
// COMPOSANT DE CHARGEMENT
// ========================================

function AuthLoadingSpinner() {
  return (
    <div className='flex h-screen items-center justify-center'>
      <div className='text-center'>
        <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto'></div>
        <p className='mt-2 text-sm text-gray-600'>
          Vérification de la session...
        </p>
      </div>
    </div>
  )
}

// ========================================
// PROVIDER PRINCIPAL
// ========================================

export function AppAuthProvider({ children }: { children: React.ReactNode }) {
  const authState = useAuthState({
    redirectOnAuth: '/dashboard',
    redirectOnLogout: '/',
    autoCheck: true,
  })

  const userRole = useAuthRole(authState.user)

  const contextValue: AuthContextType = {
    ...authState,
    userRole,
  }

  return (
    <AuthContext.Provider value={contextValue}>
      <AuthLoadingWrapper>{children}</AuthLoadingWrapper>
    </AuthContext.Provider>
  )
}

// ========================================
// WRAPPER DE CHARGEMENT
// ========================================

function AuthLoadingWrapper({ children }: { children: React.ReactNode }) {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('AuthLoadingWrapper must be used within AppAuthProvider')
  }

  const { loading } = context

  if (loading) {
    return <AuthLoadingSpinner />
  }

  return <>{children}</>
}

// ========================================
// HOOK PUBLIC
// ========================================

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error(
      'useAuth must be used within an AppAuthProvider. ' +
        'Make sure to wrap your component tree with <AppAuthProvider>.'
    )
  }

  return context
}

// ========================================
// HOOKS UTILITAIRES RÉEXPORTÉS
// ========================================

export { useAuthRole } from '@/hooks/useAuthState'

export function useRequireAuth(redirectTo = '/login') {
  const { user, loading } = useAuth()

  React.useEffect(() => {
    if (!loading && !user) {
      window.location.href = redirectTo
    }
  }, [user, loading, redirectTo])

  return { user, loading, isAuthenticated: !!user }
}
