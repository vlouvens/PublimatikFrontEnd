/**
 * Guard de sécurité pour empêcher l'accès aux pages protégées
 * après déconnexion, même avec le bouton précédent du navigateur
 */

'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { isCompletelyLoggedOut } from '@/lib/secure-logout'

interface AuthGuardProps {
  children: React.ReactNode
  requireAuth?: boolean
  redirectTo?: string
  fallback?: React.ReactNode
}

export default function AuthGuard({
  children,
  requireAuth = true,
  redirectTo = '/login',
  fallback,
}: AuthGuardProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isChecking, setIsChecking] = useState(true)
  const [isAuthorized, setIsAuthorized] = useState(false)

  useEffect(() => {
    const checkAuthStatus = () => {
      // Vérification complète de la déconnexion
      const isLoggedOut = isCompletelyLoggedOut()

      if (requireAuth && isLoggedOut) {
        // Empêcher l'affichage de la page et rediriger
        setIsAuthorized(false)

        // Forcer la redirection avec remplacement d'historique
        window.history.replaceState(null, '', redirectTo)
        router.replace(redirectTo)

        return
      }

      setIsAuthorized(true)
      setIsChecking(false)
    }

    checkAuthStatus()

    // Vérifier périodiquement si l'utilisateur a été déconnecté
    const interval = setInterval(checkAuthStatus, 2000) // Vérifier toutes les 2 secondes

    // Écouter les événements de déconnexion
    const handleLogout = () => {
      setIsAuthorized(false)
      router.replace(redirectTo)
    }

    window.addEventListener('auth:logout', handleLogout)

    // Écouter les changements de visibilité de la page
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        checkAuthStatus()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    // Écouter les événements de navigation du navigateur
    const handlePopState = () => {
      setTimeout(checkAuthStatus, 100)
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      clearInterval(interval)
      window.removeEventListener('auth:logout', handleLogout)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('popstate', handlePopState)
    }
  }, [requireAuth, redirectTo, router, pathname])

  // Pendant la vérification, afficher un loader ou le fallback
  if (isChecking) {
    return (
      fallback || (
        <div className='flex items-center justify-center min-h-screen'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600'></div>
          <span className='ml-2'>Vérification de l'authentification...</span>
        </div>
      )
    )
  }

  // Si pas autorisé, ne rien afficher (redirection en cours)
  if (requireAuth && !isAuthorized) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4'></div>
          <p>Redirection vers la page de connexion...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

/**
 * HOC pour protéger facilement les pages
 */
export function withAuthGuard<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: { requireAuth?: boolean; redirectTo?: string } = {}
) {
  const { requireAuth = true, redirectTo = '/login' } = options

  return function GuardedComponent(props: P) {
    return (
      <AuthGuard requireAuth={requireAuth} redirectTo={redirectTo}>
        <WrappedComponent {...props} />
      </AuthGuard>
    )
  }
}

/**
 * Hook pour détecter les tentatives d'accès non autorisé
 */
export function useAuthGuard(requireAuth: boolean = true) {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(!requireAuth)

  useEffect(() => {
    if (!requireAuth) {
      setIsAuthorized(true)
      return
    }

    const checkAuth = () => {
      const isLoggedOut = isCompletelyLoggedOut()

      if (isLoggedOut) {
        setIsAuthorized(false)
        router.replace('/login')
        return false
      }

      setIsAuthorized(true)
      return true
    }

    // Vérification initiale
    checkAuth()

    // Vérification périodique
    const interval = setInterval(checkAuth, 3000)

    // Écouter les événements de déconnexion
    const handleLogout = () => {
      setIsAuthorized(false)
      router.replace('/login')
    }

    window.addEventListener('auth:logout', handleLogout)

    return () => {
      clearInterval(interval)
      window.removeEventListener('auth:logout', handleLogout)
    }
  }, [requireAuth, router])

  return { isAuthorized }
}
