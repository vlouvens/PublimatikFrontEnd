/**
 * Page de test pour l'intégration de l'authentification API
 *
 * Utilisez cette page pour tester et valider la nouvelle authentification
 */

'use client'

import React, { useState } from 'react'
import { useAuth } from '@/components/providers/AuthProvider'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { User, Shield, LogOut, RefreshCw } from 'lucide-react'

export default function AuthTestPage() {
  const {
    user,
    loading,
    error,
    login,
    logout,
    refreshAuth,
    clearError,
    isAuthenticated,
  } = useAuth()

  const [testCredentials, setTestCredentials] = useState({
    email: 'test@publimatik.com',
    password: 'password123',
  })

  const [isTestLoading, setIsTestLoading] = useState(false)

  // Test de connexion
  const handleTestLogin = async () => {
    setIsTestLoading(true)
    try {
      await login(testCredentials)
    } catch (err) {
      console.error('Test login failed:', err)
    } finally {
      setIsTestLoading(false)
    }
  }

  // Test de déconnexion
  const handleTestLogout = async () => {
    setIsTestLoading(true)
    try {
      await logout()
    } catch (err) {
      console.error('Test logout failed:', err)
    } finally {
      setIsTestLoading(false)
    }
  }

  // Test de refresh
  const handleTestRefresh = async () => {
    setIsTestLoading(true)
    try {
      await refreshAuth()
    } catch (err) {
      console.error('Test refresh failed:', err)
    } finally {
      setIsTestLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-gray-50 py-12 px-4'>
      <div className='max-w-4xl mx-auto'>
        {/* En-tête */}
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-bold text-gray-900 mb-4'>
            Test d'Intégration - Authentification API
          </h1>
          <p className='text-gray-600'>
            Utilisez cette page pour tester la nouvelle authentification
          </p>
        </div>

        {/* Alerte d'erreur */}
        <ErrorAlert error={error} onClose={clearError} className='mb-6' />

        {/* État actuel */}
        <div className='bg-white rounded-lg shadow p-6 mb-6'>
          <h2 className='text-xl font-semibold mb-4 flex items-center'>
            <Shield className='h-5 w-5 mr-2' />
            État de l'Authentification
          </h2>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div className='space-y-2'>
              <div className='flex justify-between'>
                <span className='font-medium'>Statut:</span>
                <span
                  className={`px-2 py-1 rounded text-sm ${
                    isAuthenticated
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {isAuthenticated ? 'Connecté' : 'Non connecté'}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='font-medium'>Chargement:</span>
                <span className={loading ? 'text-blue-600' : 'text-gray-600'}>
                  {loading ? 'Oui' : 'Non'}
                </span>
              </div>
            </div>

            {user && (
              <div className='space-y-2'>
                <div className='flex justify-between'>
                  <span className='font-medium'>Nom:</span>
                  <span>{user.name}</span>
                </div>
                <div className='flex justify-between'>
                  <span className='font-medium'>Email:</span>
                  <span>{user.email}</span>
                </div>
                <div className='flex justify-between'>
                  <span className='font-medium'>Rôle:</span>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      user.role === 'Admin' || user.role === 'SuperAdmin'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {user.role}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tests de connexion */}
        {!isAuthenticated && (
          <div className='bg-white rounded-lg shadow p-6 mb-6'>
            <h2 className='text-xl font-semibold mb-4 flex items-center'>
              <User className='h-5 w-5 mr-2' />
              Test de Connexion
            </h2>

            <div className='space-y-4'>
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>
                  Email de test
                </label>
                <input
                  type='email'
                  value={testCredentials.email}
                  onChange={e =>
                    setTestCredentials(prev => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>
                  Mot de passe de test
                </label>
                <input
                  type='password'
                  value={testCredentials.password}
                  onChange={e =>
                    setTestCredentials(prev => ({
                      ...prev,
                      password: e.target.value,
                    }))
                  }
                  className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>

              <button
                onClick={handleTestLogin}
                disabled={isTestLoading || loading}
                className='w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-blue-400 flex items-center justify-center'
              >
                {isTestLoading ? (
                  <>
                    <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2'></div>
                    Test en cours...
                  </>
                ) : (
                  <>
                    <User className='h-4 w-4 mr-2' />
                    Tester la Connexion
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Tests utilisateur connecté */}
        {isAuthenticated && (
          <div className='bg-white rounded-lg shadow p-6 mb-6'>
            <h2 className='text-xl font-semibold mb-4'>Actions Utilisateur</h2>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <button
                onClick={handleTestRefresh}
                disabled={isTestLoading || loading}
                className='bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-green-400 flex items-center justify-center'
              >
                <RefreshCw className='h-4 w-4 mr-2' />
                Tester Refresh Token
              </button>

              <button
                onClick={handleTestLogout}
                disabled={isTestLoading || loading}
                className='bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 disabled:bg-red-400 flex items-center justify-center'
              >
                <LogOut className='h-4 w-4 mr-2' />
                Tester Déconnexion
              </button>
            </div>
          </div>
        )}

        {/* Informations de debugging */}
        <div className='bg-white rounded-lg shadow p-6'>
          <h2 className='text-xl font-semibold mb-4'>Informations Debug</h2>

          <div className='space-y-4'>
            <div>
              <h3 className='font-medium text-gray-700 mb-2'>
                Variables d'environnement
              </h3>
              <div className='bg-gray-50 p-3 rounded text-sm'>
                <div>
                  API URL: {process.env.NEXT_PUBLIC_API_URL || 'Non définie'}
                </div>
                <div>Environment: {process.env.NODE_ENV}</div>
              </div>
            </div>

            <div>
              <h3 className='font-medium text-gray-700 mb-2'>
                Cookies (visible côté client)
              </h3>
              <div className='bg-gray-50 p-3 rounded text-sm'>
                {typeof window !== 'undefined' ? (
                  <pre className='whitespace-pre-wrap'>
                    {document.cookie || 'Aucun cookie visible côté client'}
                  </pre>
                ) : (
                  'Cookies disponibles uniquement côté client'
                )}
              </div>
            </div>

            <div>
              <h3 className='font-medium text-gray-700 mb-2'>
                Checklist d'intégration
              </h3>
              <div className='space-y-2 text-sm'>
                <div className='flex items-center'>
                  <span className='text-green-600 mr-2'>✓</span>
                  Types TypeScript définis
                </div>
                <div className='flex items-center'>
                  <span className='text-green-600 mr-2'>✓</span>
                  Client API configuré
                </div>
                <div className='flex items-center'>
                  <span className='text-green-600 mr-2'>✓</span>
                  Hook d'authentification créé
                </div>
                <div className='flex items-center'>
                  <span className='text-green-600 mr-2'>✓</span>
                  Provider intégré
                </div>
                <div className='flex items-center'>
                  <span
                    className={`mr-2 ${
                      isAuthenticated ? 'text-green-600' : 'text-orange-600'
                    }`}
                  >
                    {isAuthenticated ? '✓' : '○'}
                  </span>
                  Authentification fonctionnelle
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
