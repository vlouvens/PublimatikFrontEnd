'use client'

import React, { useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Shield, AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useAuthGuard, useAuthUser } from '@/hooks/useAuthForm'

interface RouteGuardProps {
  children: ReactNode
  requireAuth?: boolean
  requiredRole?: 'User' | 'Admin' | 'SuperAdmin'
  fallbackPath?: string
  showLoadingCard?: boolean
}

export function RouteGuard({
  children,
  requireAuth = true,
  requiredRole,
  fallbackPath = '/login',
  showLoadingCard = true,
}: RouteGuardProps) {
  const router = useRouter()
  const { isAuthenticated, isAuthorized, isChecking, user } =
    useAuthGuard(requiredRole)

  useEffect(() => {
    if (!isChecking && requireAuth && !isAuthenticated) {
      router.push(fallbackPath)
    }
  }, [isChecking, requireAuth, isAuthenticated, router, fallbackPath])

  // Affichage pendant la vérification
  if (isChecking) {
    if (showLoadingCard) {
      return (
        <div className='flex items-center justify-center min-h-screen'>
          <Card className='w-full max-w-md'>
            <CardContent className='flex flex-col items-center justify-center py-8 space-y-4'>
              <Loader2 className='h-8 w-8 animate-spin text-blue-600' />
              <p className='text-gray-600'>Vérification des permissions...</p>
            </CardContent>
          </Card>
        </div>
      )
    }

    return (
      <div className='flex items-center justify-center py-8'>
        <Loader2 className='h-6 w-6 animate-spin text-blue-600' />
      </div>
    )
  }

  // Si l'authentification n'est pas requise, afficher le contenu
  if (!requireAuth) {
    return <>{children}</>
  }

  // Si l'utilisateur n'est pas authentifié
  if (!isAuthenticated) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <Card className='w-full max-w-md'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-red-600'>
              <AlertTriangle className='h-5 w-5' />
              Accès refusé
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <Alert variant='destructive'>
              <AlertTriangle className='h-4 w-4' />
              <AlertDescription>
                Vous devez être connecté pour accéder à cette page.
              </AlertDescription>
            </Alert>
            <Button
              onClick={() => router.push(fallbackPath)}
              className='w-full'
            >
              Se connecter
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Si l'utilisateur n'a pas les permissions requises
  if (requiredRole && !isAuthorized) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <Card className='w-full max-w-md'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-red-600'>
              <Shield className='h-5 w-5' />
              Permissions insuffisantes
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <Alert variant='destructive'>
              <AlertTriangle className='h-4 w-4' />
              <AlertDescription>
                Vous n'avez pas les permissions nécessaires pour accéder à cette
                page.
                <br />
                <span className='text-sm text-gray-600 mt-2 block'>
                  Rôle requis:{' '}
                  <span className='font-semibold'>{requiredRole}</span>
                  <br />
                  Votre rôle:{' '}
                  <span className='font-semibold'>{user?.role || 'Aucun'}</span>
                </span>
              </AlertDescription>
            </Alert>
            <div className='flex space-x-2'>
              <Button
                variant='outline'
                onClick={() => router.back()}
                className='flex-1'
              >
                Retour
              </Button>
              <Button
                onClick={() => router.push('/dashboard')}
                className='flex-1'
              >
                Tableau de bord
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // L'utilisateur a les permissions, afficher le contenu
  return <>{children}</>
}

interface AdminRouteGuardProps {
  children: ReactNode
  showLoadingCard?: boolean
}

export function AdminRouteGuard({
  children,
  showLoadingCard = true,
}: AdminRouteGuardProps) {
  return (
    <RouteGuard
      requireAuth={true}
      requiredRole='Admin'
      fallbackPath='/login'
      showLoadingCard={showLoadingCard}
    >
      {children}
    </RouteGuard>
  )
}

interface SuperAdminRouteGuardProps {
  children: ReactNode
  showLoadingCard?: boolean
}

export function SuperAdminRouteGuard({
  children,
  showLoadingCard = true,
}: SuperAdminRouteGuardProps) {
  return (
    <RouteGuard
      requireAuth={true}
      requiredRole='SuperAdmin'
      fallbackPath='/login'
      showLoadingCard={showLoadingCard}
    >
      {children}
    </RouteGuard>
  )
}

interface ConditionalRenderProps {
  children: ReactNode
  condition: 'authenticated' | 'unauthenticated' | 'admin' | 'superAdmin'
  fallback?: ReactNode
}

export function ConditionalRender({
  children,
  condition,
  fallback = null,
}: ConditionalRenderProps) {
  const { user, isAuthenticated, isLoading, isAdmin, isSuperAdmin } =
    useAuthUser()

  if (isLoading) {
    return <Loader2 className='h-4 w-4 animate-spin' />
  }

  const shouldRender = (() => {
    switch (condition) {
      case 'authenticated':
        return isAuthenticated
      case 'unauthenticated':
        return !isAuthenticated
      case 'admin':
        return isAuthenticated && isAdmin()
      case 'superAdmin':
        return isAuthenticated && isSuperAdmin()
      default:
        return false
    }
  })()

  return shouldRender ? <>{children}</> : <>{fallback}</>
}

// Hook pour vérifier les permissions dans les composants
export function usePermissions() {
  const { user, isAuthenticated, isLoading } = useAuthUser()

  const hasPermission = (requiredRole?: string): boolean => {
    if (!isAuthenticated || !user) return false
    if (!requiredRole) return true

    const userRole = user.role

    // SuperAdmin a accès à tout
    if (userRole === 'SuperAdmin') return true

    // Admin a accès aux routes User et Admin
    if (userRole === 'Admin' && ['User', 'Admin'].includes(requiredRole))
      return true

    // User a accès uniquement aux routes User
    if (userRole === 'User' && requiredRole === 'User') return true

    return false
  }

  const canAccess = (path: string): boolean => {
    // Routes publiques
    const publicPaths = [
      '/',
      '/login',
      '/register',
      '/about',
      '/pricing',
      '/contact',
    ]
    if (publicPaths.includes(path)) return true

    // Routes admin
    if (path.startsWith('/admin')) {
      return hasPermission('Admin')
    }

    // Routes utilisateur authentifié
    return isAuthenticated
  }

  return {
    user,
    isAuthenticated,
    isLoading,
    hasPermission,
    canAccess,
    isUser: () => user?.role === 'User',
    isAdmin: () => ['Admin', 'SuperAdmin'].includes(user?.role || ''),
    isSuperAdmin: () => user?.role === 'SuperAdmin',
  }
}
