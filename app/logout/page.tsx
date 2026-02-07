'use client'

import { useEffect } from 'react'
import { signOut } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { LogOut, Loader2 } from 'lucide-react'

export default function LogoutPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const performLogout = async () => {
      try {
        // Invalider la session côté serveur (supprime access_token/refresh_token cookies)
        try {
          await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include',
          })
        } catch (e) {
          console.warn('API logout failed (continuing):', e)
        }

        await signOut({
          callbackUrl: '/',
          redirect: false,
        })

        // Nettoyer le localStorage
        if (typeof window !== 'undefined') {
          // Variantes historiques
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          localStorage.removeItem('tokenExpiry')
          // Clés utilisées par le service API
          localStorage.removeItem('auth_token')
          localStorage.removeItem('refresh_token')
        }

        // Redirection après un court délai
        const callback = searchParams?.get('callback')
        const target = callback && callback.startsWith('/') ? callback : '/'
        setTimeout(() => {
          router.push(target)
        }, 800)
      } catch (error) {
        console.error('Erreur lors de la déconnexion:', error)
        router.push('/')
      }
    }

    performLogout()
  }, [router, searchParams])

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-50'>
      <Card className='w-full max-w-md'>
        <CardHeader className='text-center'>
          <div className='mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4'>
            <LogOut className='w-6 h-6 text-blue-600' />
          </div>
          <CardTitle className='text-xl'>Déconnexion en cours</CardTitle>
          <CardDescription>
            Vous allez être redirigé vers la page d'accueil
          </CardDescription>
        </CardHeader>
        <CardContent className='text-center'>
          <div className='flex items-center justify-center gap-2 text-gray-600'>
            <Loader2 className='w-4 h-4 animate-spin' />
            <span>Déconnexion...</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
