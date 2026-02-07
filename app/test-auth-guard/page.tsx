/**
 * Page de test pour AuthGuard
 * Test de protection des routes et déconnexion sécurisée
 */

'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Shield, ShieldCheck, Clock, Lock } from 'lucide-react'
import AuthGuard from '@/components/auth/AuthGuard'
import { useAuth } from '@/hooks/usePublimatikApi'

function ProtectedContent() {
  const [counter, setCounter] = useState(0)
  const { logout } = useAuth()

  useEffect(() => {
    const timer = setInterval(() => {
      setCounter(prev => prev + 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  return (
    <div className='space-y-4'>
      <Alert>
        <ShieldCheck className='h-4 w-4' />
        <AlertDescription>
          ✅ Contenu protégé accessible ! Vous êtes authentifié.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Clock className='w-5 h-5' />
            Statut de la session
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-2'>
            <div className='flex justify-between'>
              <span>Temps de session :</span>
              <span className='font-mono text-green-600'>{counter}s</span>
            </div>
            <div className='flex justify-between'>
              <span>Status AuthGuard :</span>
              <span className='text-green-600'>🔒 Protégé</span>
            </div>
            <div className='flex justify-between'>
              <span>Vérifications actives :</span>
              <span className='text-blue-600'>✅ Complète</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
        <Button
          onClick={() => logout()}
          variant='destructive'
          className='w-full'
        >
          🚪 Test déconnexion sécurisée
        </Button>

        <Button
          onClick={() => window.history.back()}
          variant='outline'
          className='w-full'
        >
          ⬅️ Test retour navigateur
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>🔧 Tests à effectuer</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className='list-decimal list-inside space-y-2 text-sm'>
            <li>
              <strong>Test déconnexion :</strong> Cliquez sur "Test déconnexion
              sécurisée" - vous devriez être redirigé vers la page de connexion
            </li>
            <li>
              <strong>Test retour navigateur :</strong> Après déconnexion,
              essayez de revenir sur cette page via le bouton précédent du
              navigateur - l'accès devrait être bloqué
            </li>
            <li>
              <strong>Test accès direct :</strong> Copiez l'URL de cette page et
              essayez d'y accéder dans un nouvel onglet sans être connecté
            </li>
            <li>
              <strong>Test session expirée :</strong> Supprimez manuellement les
              cookies dans les DevTools - la page devrait vous rediriger
              automatiquement
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}

export default function AuthGuardTestPage() {
  return (
    <div className='container mx-auto p-8 max-w-4xl'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold mb-2 flex items-center gap-2'>
          <Shield className='w-8 h-8' />
          🧪 Test AuthGuard - Protection des routes
        </h1>
        <p className='text-muted-foreground'>
          Cette page teste le système de protection AuthGuard et la déconnexion
          sécurisée.
        </p>
      </div>

      <AuthGuard
        fallback={
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-red-600'>
                <Lock className='w-5 h-5' />
                Accès non autorisé
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Alert variant='destructive'>
                <AlertDescription>
                  🚫 Cette page est protégée. Vous devez être connecté pour y
                  accéder. Redirection vers la page de connexion en cours...
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        }
      >
        <ProtectedContent />
      </AuthGuard>
    </div>
  )
}
