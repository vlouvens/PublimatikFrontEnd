'use client'

import { useEffect, useState } from 'react'
import { useSecureAuth } from '@/contexts/SecureAuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function SessionTestPage() {
  const { user, isAuthenticated, isLoading, login, logout } = useSecureAuth()
  const [cookies, setCookies] = useState<string>('')

  useEffect(() => {
    // Récupérer les cookies depuis le navigateur
    setCookies(document.cookie)
  }, [])

  const handleTestLogin = async () => {
    try {
      console.log('🔄 Tentative de connexion avec logs détaillés...')

      // Utiliser le service SecureAuth au lieu d'un appel direct
      await login('admin@publimatik.com', 'Admin123!')
      
      // Si on arrive ici, la connexion a réussi
      console.log('✅ Connexion réussie')
      console.log('🔄 Cookies dans document.cookie:', document.cookie)

      // Rafraîchir les cookies affichés
      setCookies(document.cookie)

      // Maintenant tester si le middleware reconnaît la session
      const testResponse = await fetch('/dashboard', {
        method: 'GET',
        credentials: 'include',
      })
      console.log(
        '🔄 Test accès dashboard après login:',
        testResponse.status,
        testResponse.url
      )
    } catch (error) {
      console.error('❌ Erreur de connexion:', error)
    }
  }

  const handleLogout = async () => {
    await logout()
    setCookies(document.cookie)
  }

  if (isLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div>Chargement...</div>
      </div>
    )
  }

  return (
    <div className='min-h-screen p-8'>
      <div className='max-w-4xl mx-auto space-y-6'>
        <Card>
          <CardHeader>
            <CardTitle>Test de Session Sécurisée</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div>
              <strong>État de l'authentification:</strong>
              <div className='ml-4'>
                <p>Connecté: {isAuthenticated ? '✅ Oui' : '❌ Non'}</p>
                <p>Utilisateur: {user ? `${user.email}` : 'Aucun'}</p>
                <p>Rôle: {user?.role || 'Aucun'}</p>
              </div>
            </div>

            <div>
              <strong>Cookies actuels:</strong>
              <div className='bg-gray-100 p-2 rounded mt-2 text-sm font-mono'>
                {cookies || 'Aucun cookie'}
              </div>
            </div>

            <div className='flex gap-4'>
              <Button onClick={handleTestLogin} disabled={isAuthenticated}>
                Se connecter (admin)
              </Button>
              <Button
                onClick={handleLogout}
                disabled={!isAuthenticated}
                variant='outline'
              >
                Se déconnecter
              </Button>
            </div>

            <div className='space-y-2'>
              <p>
                <strong>Tests de navigation:</strong>
              </p>
              <div className='flex gap-2'>
                <Link href='/login'>
                  <Button variant='outline' size='sm'>
                    Aller vers /login
                  </Button>
                </Link>
                <Link href='/register'>
                  <Button variant='outline' size='sm'>
                    Aller vers /register
                  </Button>
                </Link>
                <Link href='/dashboard'>
                  <Button variant='outline' size='sm'>
                    Aller vers /dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
