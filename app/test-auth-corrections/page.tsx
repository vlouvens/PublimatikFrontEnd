/**
 * Composant de test pour les corrections d'authentification
 * Vérification du logout et refresh token avec nouveaux contrats
 */

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { CheckCircle, XCircle, AlertTriangle, RefreshCw } from 'lucide-react'
import { useAuth } from '@/hooks/usePublimatikApi'

export default function AuthTestPage() {
  const { user, isAuthenticated, login, logout, quickLogout } = useAuth()
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [testResults, setTestResults] = useState<{
    login?: { success: boolean; message: string }
    logout?: { success: boolean; message: string }
    quickLogout?: { success: boolean; message: string }
    refresh?: { success: boolean; message: string }
  }>({})

  const testLogin = async () => {
    setIsLoggingIn(true)
    setTestResults(prev => ({ ...prev, login: undefined }))

    try {
      // Utiliser des identifiants de test
      await login({
        email: 'redirectiontest1754677204174@publimatik.com',
        password: 'RedirectionTest2025!',
      })

      setTestResults(prev => ({
        ...prev,
        login: {
          success: true,
          message: 'Connexion réussie avec stockage sécurisé des tokens',
        },
      }))
    } catch (error: any) {
      setTestResults(prev => ({
        ...prev,
        login: {
          success: false,
          message: `Erreur de connexion: ${error.message}`,
        },
      }))
    } finally {
      setIsLoggingIn(false)
    }
  }

  const testLogout = async () => {
    setIsLoggingOut(true)
    setTestResults(prev => ({ ...prev, logout: undefined }))

    try {
      await logout() // Déconnexion sécurisée complète

      setTestResults(prev => ({
        ...prev,
        logout: {
          success: true,
          message:
            'Déconnexion sécurisée réussie avec nettoyage complet (cookies + sessions + redirection forcée)',
        },
      }))
    } catch (error: any) {
      setTestResults(prev => ({
        ...prev,
        logout: {
          success: false,
          message: `Erreur de déconnexion sécurisée: ${error.message}`,
        },
      }))
    } finally {
      setIsLoggingOut(false)
    }
  }

  const testQuickLogout = async () => {
    setIsLoggingOut(true)
    setTestResults(prev => ({ ...prev, quickLogout: undefined }))

    try {
      await quickLogout() // Déconnexion rapide

      setTestResults(prev => ({
        ...prev,
        quickLogout: {
          success: true,
          message:
            'Déconnexion rapide réussie (sans nettoyage complet des cookies)',
        },
      }))
    } catch (error: any) {
      setTestResults(prev => ({
        ...prev,
        quickLogout: {
          success: false,
          message: `Erreur de déconnexion rapide: ${error.message}`,
        },
      }))
    } finally {
      setIsLoggingOut(false)
    }
  }

  const testRefreshToken = async () => {
    setTestResults(prev => ({ ...prev, refresh: undefined }))

    try {
      // Tenter un refresh token
      const publimatikApi = (await import('@/lib/publimatik-api')).default
      await publimatikApi.refreshToken()

      setTestResults(prev => ({
        ...prev,
        refresh: {
          success: true,
          message:
            'Refresh token réussi avec nouveau contrat API (userAgent + ipAddress)',
        },
      }))
    } catch (error: any) {
      setTestResults(prev => ({
        ...prev,
        refresh: {
          success: false,
          message: `Erreur refresh token: ${error.message}`,
        },
      }))
    }
  }

  const getStatusIcon = (result?: { success: boolean }) => {
    if (!result) return <AlertTriangle className='w-4 h-4 text-yellow-500' />
    return result.success ? (
      <CheckCircle className='w-4 h-4 text-green-500' />
    ) : (
      <XCircle className='w-4 h-4 text-red-500' />
    )
  }

  return (
    <div className='container mx-auto p-8 max-w-4xl'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold mb-2'>
          🔧 Test des corrections d'authentification
        </h1>
        <p className='text-muted-foreground'>
          Vérification du logout et refresh token avec les nouveaux contrats
          d'API
        </p>
      </div>

      {/* Status actuel */}
      <Card className='mb-6'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <CheckCircle className='w-5 h-5' />
            Status d'authentification
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-2'>
            <div className='flex justify-between'>
              <span>Connecté:</span>
              <span
                className={isAuthenticated ? 'text-green-600' : 'text-red-600'}
              >
                {isAuthenticated ? '✅ Oui' : '❌ Non'}
              </span>
            </div>
            {user && (
              <div className='flex justify-between'>
                <span>Email:</span>
                <span className='text-blue-600'>{user.email}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tests */}
      <div className='grid gap-6 md:grid-cols-3'>
        {/* Test de connexion */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              {getStatusIcon(testResults.login)}
              Test de connexion
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <p className='text-sm text-muted-foreground'>
              Test de la connexion avec stockage sécurisé des tokens
            </p>

            <Button
              onClick={testLogin}
              disabled={isLoggingIn || isAuthenticated}
              className='w-full'
            >
              {isLoggingIn ? 'Connexion...' : 'Tester la connexion'}
            </Button>

            {testResults.login && (
              <Alert
                variant={testResults.login.success ? 'default' : 'destructive'}
              >
                <AlertDescription>{testResults.login.message}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Test de déconnexion */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              {getStatusIcon(testResults.logout)}
              Test de déconnexion sécurisée
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <p className='text-sm text-muted-foreground'>
              Test avec nettoyage complet : cookies + sessions + redirection
              forcée
            </p>

            <Button
              onClick={testLogout}
              disabled={isLoggingOut || !isAuthenticated}
              variant='outline'
              className='w-full'
            >
              {isLoggingOut
                ? 'Déconnexion...'
                : 'Tester la déconnexion sécurisée'}
            </Button>

            {testResults.logout && (
              <Alert
                variant={testResults.logout.success ? 'default' : 'destructive'}
              >
                <AlertDescription>
                  {testResults.logout.message}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Test de déconnexion rapide */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              {getStatusIcon(testResults.quickLogout)}
              Test de déconnexion rapide
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <p className='text-sm text-muted-foreground'>
              Déconnexion simple sans nettoyage complet des cookies
            </p>

            <Button
              onClick={testQuickLogout}
              disabled={isLoggingOut || !isAuthenticated}
              variant='secondary'
              className='w-full'
            >
              {isLoggingOut ? 'Déconnexion...' : 'Tester déconnexion rapide'}
            </Button>

            {testResults.quickLogout && (
              <Alert
                variant={
                  testResults.quickLogout.success ? 'default' : 'destructive'
                }
              >
                <AlertDescription>
                  {testResults.quickLogout.message}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Test refresh token */}
        <Card className='md:col-span-3'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              {getStatusIcon(testResults.refresh)}
              <RefreshCw className='w-5 h-5' />
              Test refresh token
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <p className='text-sm text-muted-foreground'>
              Test du refresh token avec nouveau contrat : userAgent + ipAddress
            </p>

            <Button
              onClick={testRefreshToken}
              disabled={!isAuthenticated}
              variant='secondary'
              className='w-full'
            >
              Tester le refresh token
            </Button>

            {testResults.refresh && (
              <Alert
                variant={
                  testResults.refresh.success ? 'default' : 'destructive'
                }
              >
                <AlertDescription>
                  {testResults.refresh.message}
                </AlertDescription>
              </Alert>
            )}

            <div className='mt-4 p-4 bg-blue-50 rounded-lg'>
              <h4 className='font-semibold text-blue-800 mb-2'>
                📋 Contrats API corrigés
              </h4>
              <div className='text-sm space-y-2'>
                <div>
                  <strong>POST /api/auth/refresh-token:</strong>
                  <code className='ml-2 text-xs'>
                    {
                      '{ "refreshToken": "...", "userAgent": "...", "ipAddress": "..." }'
                    }
                  </code>
                </div>
                <div>
                  <strong>POST /api/auth/logout:</strong>
                  <code className='ml-2 text-xs'>
                    {
                      '{ "refreshToken": "...", "userAgent": "...", "ipAddress": "..." }'
                    }
                  </code>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Informations supplémentaires */}
      <Card className='mt-6'>
        <CardHeader>
          <CardTitle>🔍 Système de déconnexion sécurisée implémenté</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <div>
              <h4 className='font-semibold'>
                1. Déconnexion sécurisée complète
              </h4>
              <ul className='text-sm text-muted-foreground ml-4 list-disc'>
                <li>
                  ✅ Nettoyage de tous les cookies (y compris multi-domaines)
                </li>
                <li>✅ Suppression du localStorage et sessionStorage</li>
                <li>✅ Redirection forcée vers la page de connexion</li>
                <li>
                  ✅ Empêche le retour en arrière du navigateur vers les pages
                  protégées
                </li>
                <li>
                  ✅ Gestion des événements popstate pour sécurité maximale
                </li>
              </ul>
            </div>

            <div>
              <h4 className='font-semibold'>
                2. Déconnexion rapide (optionnelle)
              </h4>
              <ul className='text-sm text-muted-foreground ml-4 list-disc'>
                <li>⚡ Déconnexion simple via API uniquement</li>
                <li>⚡ Pas de nettoyage complet des cookies locaux</li>
                <li>⚡ Plus rapide mais moins sécurisée</li>
              </ul>
            </div>

            <div>
              <h4 className='font-semibold'>
                3. Contrôle d'accès avec AuthGuard
              </h4>
              <ul className='text-sm text-muted-foreground ml-4 list-disc'>
                <li>🛡️ Vérification en temps réel de l'authentification</li>
                <li>🛡️ Redirection automatique si session expirée</li>
                <li>
                  🛡️ Protection contre les tentatives d'accès non autorisées
                </li>
                <li>🛡️ Hook useAuthGuard pour une intégration facile</li>
              </ul>
            </div>

            <div>
              <h4 className='font-semibold'>4. Contrats API respectés</h4>
              <ul className='text-sm text-muted-foreground ml-4 list-disc'>
                <li>Logout/Refresh : refreshToken + userAgent + ipAddress</li>
                <li>Détection automatique de l'user agent</li>
                <li>Récupération de l'IP via service externe</li>
                <li>Fallback sécurisé si récupération IP échoue</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
