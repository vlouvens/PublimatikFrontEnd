'use client'

import React, { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, usePathname } from 'next/navigation'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { RefreshCw, AlertCircle, CheckCircle, Info } from 'lucide-react'

export default function PostsDebugPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const { t, locale, isInitialized, userLanguage } = useGlobalLocale()
  
  const [apiTest, setApiTest] = useState({
    status: 'pending',
    data: null,
    error: null,
  })
  const [debugInfo, setDebugInfo] = useState({
    timestamp: new Date().toISOString(),
    href: '',
    userAgent: '',
  })

  useEffect(() => {
    // Récupérer les infos de debug
    if (typeof window !== 'undefined') {
      setDebugInfo({
        timestamp: new Date().toISOString(),
        href: window.location.href,
        userAgent: navigator.userAgent,
      })
    }
  }, [])

  const testApiConnection = async () => {
    setApiTest({ status: 'loading', data: null, error: null })
    
    try {
      console.log('[Debug] Test de connexion à l\'API /api/posts')
      
      const response = await fetch('/api/posts', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      console.log('[Debug] Réponse API:', response.status, response.statusText)
      
      if (response.ok) {
        const data = await response.json()
        console.log('[Debug] Données reçues:', data)
        setApiTest({ status: 'success', data, error: null })
      } else {
        const errorText = await response.text()
        console.log('[Debug] Erreur API:', errorText)
        setApiTest({ 
          status: 'error', 
          data: null, 
          error: `${response.status}: ${errorText}` 
        })
      }
    } catch (error) {
      console.error('[Debug] Erreur de connexion:', error)
      setApiTest({ 
        status: 'error', 
        data: null, 
        error: error instanceof Error ? error.message : 'Erreur inconnue' 
      })
    }
  }

  const navigateToPostsPage = () => {
    console.log('[Debug] Navigation vers /dashboard/posts')
    router.push('/dashboard/posts')
  }

  const navigateBackToDashboard = () => {
    console.log('[Debug] Navigation vers /dashboard')
    router.push('/dashboard')
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'error': return <AlertCircle className="h-5 w-5 text-red-500" />
      case 'loading': return <RefreshCw className="h-5 w-5 animate-spin text-blue-500" />
      default: return <Info className="h-5 w-5 text-gray-500" />
    }
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">
          🔧 Debug Page - Posts Route
        </h1>
        <p className="text-gray-600">
          Diagnostic de la route /dashboard/posts et de l'API associée
        </p>
      </div>

      {/* Statut de la session */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🔐 État de l'Authentification
            <Badge variant={session ? 'default' : 'destructive'}>
              {session ? 'Connecté' : 'Non connecté'}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-sm text-gray-500">Statut</div>
              <div className="font-medium">{status}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Email</div>
              <div className="font-medium">{session?.user?.email || 'N/A'}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Nom</div>
              <div className="font-medium">{session?.user?.name || 'N/A'}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Expires</div>
              <div className="font-medium">
                {session?.expires ? new Date(session.expires).toLocaleString() : 'N/A'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* État i18n */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🌍 État Internationalisation
            <Badge variant={isInitialized ? 'default' : 'secondary'}>
              {isInitialized ? 'Initialisé' : 'En cours...'}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-sm text-gray-500">Locale</div>
              <div className="font-medium">{locale}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Langue Utilisateur</div>
              <div className="font-medium">{userLanguage || 'N/A'}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Test Traduction</div>
              <div className="font-medium">{t('navigation.posts', 'Posts')}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Initialisé</div>
              <div className="font-medium">{isInitialized ? 'Oui' : 'Non'}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test API */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            📡 Test API /api/posts
            {getStatusIcon(apiTest.status)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Button onClick={testApiConnection} disabled={apiTest.status === 'loading'}>
              {apiTest.status === 'loading' ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Test en cours...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Tester l'API
                </>
              )}
            </Button>

            {apiTest.status === 'success' && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="text-green-800 font-medium mb-2">✅ API fonctionne !</div>
                <div className="text-sm text-green-700">
                  Posts reçus : {apiTest.data?.posts?.length || 0}
                </div>
                <details className="mt-2">
                  <summary className="cursor-pointer text-green-600">Voir les données</summary>
                  <pre className="mt-2 text-xs bg-white p-2 rounded border overflow-auto">
                    {JSON.stringify(apiTest.data, null, 2)}
                  </pre>
                </details>
              </div>
            )}

            {apiTest.status === 'error' && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="text-red-800 font-medium mb-2">❌ Erreur API</div>
                <div className="text-sm text-red-700">{apiTest.error}</div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Info système */}
      <Card>
        <CardHeader>
          <CardTitle>💻 Informations Système</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div><strong>URL actuelle :</strong> {debugInfo.href}</div>
            <div><strong>Pathname :</strong> {pathname}</div>
            <div><strong>Timestamp :</strong> {debugInfo.timestamp}</div>
            <div><strong>User Agent :</strong> {debugInfo.userAgent.slice(0, 100)}...</div>
          </div>
        </CardContent>
      </Card>

      {/* Actions de navigation */}
      <Card>
        <CardHeader>
          <CardTitle>🧭 Actions de Navigation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Button onClick={navigateToPostsPage} variant="default">
              Aller à /dashboard/posts
            </Button>
            <Button onClick={navigateBackToDashboard} variant="outline">
              Retour Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-800">📋 Instructions de Debug</CardTitle>
        </CardHeader>
        <CardContent className="text-blue-700">
          <ol className="list-decimal list-inside space-y-2">
            <li>Vérifiez l'état de l'authentification ci-dessus</li>
            <li>Testez l'API avec le bouton "Tester l'API"</li>
            <li>Utilisez "Aller à /dashboard/posts" pour reproduire le problème</li>
            <li>Vérifiez la console du navigateur pour les erreurs</li>
            <li>Comparez avec le comportement attendu</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}
