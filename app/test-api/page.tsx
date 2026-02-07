'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuthToast } from '@/hooks/use-auth-toast'
import { authService } from '@/services/authService'

/**
 * Page de test pour l'intégration API et les toasts
 * À supprimer en production
 */
export default function ApiTestPage() {
  const authToast = useAuthToast()
  const [email, setEmail] = useState('admin@publimatik.com')
  const [password, setPassword] = useState('Demo123456!')
  const [isLoading, setIsLoading] = useState(false)

  const testLogin = async () => {
    setIsLoading(true)
    try {
      const response = await authService.login(email, password)
      authToast.showLoginSuccess(response.user?.name)
      console.log('Login response:', response)
    } catch (error: any) {
      authToast.showAuthError(error.message)
      console.error('Login error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const testRegister = async () => {
    setIsLoading(true)
    try {
      const response = await authService.register({
        name: 'Test User',
        company: 'Test Company',
        email: 'test@example.com',
        password: 'TestPassword123!',
        language: 'fr',
      })
      authToast.showRegisterSuccess()
      console.log('Register response:', response)
    } catch (error: any) {
      authToast.showAuthError(error.message)
      console.error('Register error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const testToasts = () => {
    authToast.showSuccess({
      title: 'Test Success',
      description: 'Ceci est un test de toast de succès',
    })
    
    setTimeout(() => {
      authToast.showError({
        title: 'Test Error',
        description: 'Ceci est un test de toast d\'erreur',
      })
    }, 1000)
    
    setTimeout(() => {
      authToast.showInfo({
        title: 'Test Info',
        description: 'Ceci est un test de toast d\'information',
      })
    }, 2000)
  }

  const testValidationError = () => {
    authToast.showValidationError(['Email invalide', 'Mot de passe trop court'])
  }

  const testNetworkError = () => {
    authToast.showNetworkError()
  }

  return (
    <div className='min-h-screen bg-gray-50 p-8'>
      <div className='max-w-2xl mx-auto'>
        <h1 className='text-3xl font-bold text-gray-900 mb-8'>
          Test de l'intégration API et Toasts
        </h1>
        
        <div className='bg-white rounded-lg shadow-lg p-6 space-y-6'>
          {/* Test Login */}
          <div className='space-y-4'>
            <h2 className='text-xl font-semibold text-gray-800'>Test Login</h2>
            <div className='grid grid-cols-2 gap-4'>
              <Input
                type='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder='Email'
              />
              <Input
                type='password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder='Password'
              />
            </div>
            <Button 
              onClick={testLogin} 
              disabled={isLoading}
              className='w-full'
            >
              {isLoading ? 'Test en cours...' : 'Tester Login'}
            </Button>
          </div>

          {/* Test Register */}
          <div className='space-y-4'>
            <h2 className='text-xl font-semibold text-gray-800'>Test Register</h2>
            <Button 
              onClick={testRegister} 
              disabled={isLoading}
              className='w-full'
              variant='secondary'
            >
              {isLoading ? 'Test en cours...' : 'Tester Register'}
            </Button>
          </div>

          {/* Test Toasts */}
          <div className='space-y-4'>
            <h2 className='text-xl font-semibold text-gray-800'>Test Toasts</h2>
            <div className='grid grid-cols-2 gap-4'>
              <Button onClick={testToasts} variant='outline'>
                Tester Toasts Génériques
              </Button>
              <Button onClick={testValidationError} variant='outline'>
                Tester Erreur Validation
              </Button>
              <Button onClick={testNetworkError} variant='outline'>
                Tester Erreur Réseau
              </Button>
              <Button onClick={() => authToast.showLogoutSuccess()} variant='outline'>
                Tester Logout Success
              </Button>
            </div>
          </div>

          {/* Informations système */}
          <div className='space-y-4'>
            <h2 className='text-xl font-semibold text-gray-800'>Informations</h2>
            <div className='bg-gray-100 rounded-lg p-4 text-sm'>
              <p><strong>API Base URL:</strong> {process.env.NEXT_PUBLIC_API_BASE_URL || 'Non définie'}</p>
              <p><strong>Environment:</strong> {process.env.NODE_ENV}</p>
              <p><strong>Toast Timer:</strong> Succès: 4s, Erreurs: 6s, Info: 5s</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
