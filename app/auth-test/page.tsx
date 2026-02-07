'use client'

import { useState, useEffect } from 'react'
import {
  createAndStoreTestToken,
  testAuthSystem,
  clearAuthData,
  getCurrentToken,
} from '@/lib/auth-test-helper'

export default function AuthTestPage() {
  const [authStatus, setAuthStatus] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [testResults, setTestResults] = useState<any>(null)

  // Fonction pour rafraîchir le statut d'authentification
  const refreshAuthStatus = () => {
    const status = testAuthSystem()
    setAuthStatus(status)
    return status
  }

  // Effet pour charger le statut initial
  useEffect(() => {
    refreshAuthStatus()
  }, [])

  // Fonction pour créer un token de test
  const handleCreateTestToken = async () => {
    setLoading(true)
    try {
      const token = createAndStoreTestToken()
      refreshAuthStatus()
      alert('✅ Token de test créé avec succès!')
    } catch (error) {
      alert('❌ Erreur lors de la création du token: ' + error)
    }
    setLoading(false)
  }

  // Fonction pour tester les endpoints API
  const handleTestApiEndpoints = async () => {
    setLoading(true)
    const results: any = {}

    const endpoints = [
      '/api/users/me',
      '/api/users/me/stats',
      '/api/users/me/preferences',
    ]

    for (const endpoint of endpoints) {
      try {
        const token = getCurrentToken() // Utilise maintenant les cookies
        const response = await fetch(endpoint, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        })

        results[endpoint] = {
          status: response.status,
          success: response.ok,
          data: response.ok ? await response.json() : await response.text(),
        }
      } catch (error) {
        results[endpoint] = {
          status: 'ERROR',
          success: false,
          error: error instanceof Error ? error.message : 'Erreur inconnue',
        }
      }
    }

    setTestResults(results)
    setLoading(false)
  }

  // Fonction pour effacer les données
  const handleClearAuth = () => {
    clearAuthData()
    refreshAuthStatus()
    setTestResults(null)
    alert("🧹 Données d'authentification supprimées")
  }

  return (
    <div className='min-h-screen bg-gray-50 py-12 px-4'>
      <div className='max-w-4xl mx-auto'>
        <div className='bg-white rounded-lg shadow-lg p-8'>
          <h1 className='text-3xl font-bold text-gray-900 mb-8 text-center'>
            🧪 Test d'Authentification Publimatik
          </h1>

          {/* Statut d'authentification */}
          <div className='mb-8 p-6 bg-gray-50 rounded-lg'>
            <h2 className='text-xl font-semibold mb-4'>📊 Statut Actuel</h2>
            {authStatus && (
              <div className='space-y-3'>
                <div className='flex items-center space-x-2'>
                  <span
                    className={`w-3 h-3 rounded-full ${authStatus.hasToken ? 'bg-green-500' : 'bg-red-500'}`}
                  ></span>
                  <span>
                    Token présent: {authStatus.hasToken ? '✅ Oui' : '❌ Non'}
                  </span>
                </div>
                <div className='flex items-center space-x-2'>
                  <span
                    className={`w-3 h-3 rounded-full ${authStatus.tokenValid ? 'bg-green-500' : 'bg-red-500'}`}
                  ></span>
                  <span>
                    Token valide: {authStatus.tokenValid ? '✅ Oui' : '❌ Non'}
                  </span>
                </div>
                <div className='flex items-center space-x-2'>
                  <span
                    className={`w-3 h-3 rounded-full ${authStatus.userData ? 'bg-green-500' : 'bg-red-500'}`}
                  ></span>
                  <span>
                    Données utilisateur:{' '}
                    {authStatus.userData ? '✅ Oui' : '❌ Non'}
                  </span>
                </div>

                {authStatus.userData && (
                  <div className='mt-4 p-3 bg-blue-50 rounded'>
                    <h3 className='font-medium text-blue-900'>Utilisateur:</h3>
                    <pre className='text-sm text-blue-800'>
                      {JSON.stringify(authStatus.userData, null, 2)}
                    </pre>
                  </div>
                )}

                {/* Affichage des informations sur les cookies */}
                {authStatus.cookieInfo && (
                  <div className='mt-4 p-3 bg-green-50 rounded'>
                    <h3 className='font-medium text-green-900'>
                      État des Cookies:
                    </h3>
                    <div className='text-sm text-green-800 mt-2'>
                      <div>
                        Access Token: {authStatus.cookieInfo.accessToken}
                      </div>
                      <div>
                        Refresh Token: {authStatus.cookieInfo.refreshToken}
                      </div>
                      <div className='mt-2 text-xs'>
                        <details>
                          <summary className='cursor-pointer'>
                            Tous les cookies (cliquez pour voir)
                          </summary>
                          <pre className='mt-2 p-2 bg-white rounded text-xs overflow-x-auto'>
                            {JSON.stringify(
                              authStatus.cookieInfo.allCookies,
                              null,
                              2
                            )}
                          </pre>
                        </details>
                      </div>
                    </div>
                  </div>
                )}

                {authStatus.recommendations.length > 0 && (
                  <div className='mt-4 p-3 bg-yellow-50 rounded'>
                    <h3 className='font-medium text-yellow-900'>
                      Recommandations:
                    </h3>
                    <ul className='text-sm text-yellow-800 list-disc pl-5 mt-2'>
                      {authStatus.recommendations.map((rec, index) => (
                        <li key={index}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className='mb-8 space-y-4'>
            <h2 className='text-xl font-semibold'>🛠️ Actions</h2>
            <div className='flex flex-wrap gap-4'>
              <button
                onClick={handleCreateTestToken}
                disabled={loading}
                className='bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg disabled:opacity-50 transition-colors'
              >
                🔑 Créer Token de Test
              </button>

              <button
                onClick={handleTestApiEndpoints}
                disabled={loading}
                className='bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg disabled:opacity-50 transition-colors'
              >
                🧪 Tester les APIs
              </button>

              <button
                onClick={handleClearAuth}
                disabled={loading}
                className='bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg disabled:opacity-50 transition-colors'
              >
                🧹 Effacer Données
              </button>

              <button
                onClick={refreshAuthStatus}
                disabled={loading}
                className='bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg disabled:opacity-50 transition-colors'
              >
                🔄 Rafraîchir
              </button>
            </div>
          </div>

          {/* Résultats des tests */}
          {testResults && (
            <div className='mb-8'>
              <h2 className='text-xl font-semibold mb-4'>
                📋 Résultats des Tests API
              </h2>
              <div className='space-y-4'>
                {Object.entries(testResults).map(
                  ([endpoint, result]: [string, any]) => (
                    <div
                      key={endpoint}
                      className={`p-4 rounded-lg border-l-4 ${
                        result.success
                          ? 'bg-green-50 border-green-500'
                          : 'bg-red-50 border-red-500'
                      }`}
                    >
                      <h3 className='font-medium text-gray-900'>{endpoint}</h3>
                      <div className='mt-2 text-sm'>
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                            result.success
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {result.status}
                        </span>
                      </div>

                      {result.data && (
                        <div className='mt-3 p-3 bg-gray-100 rounded text-sm'>
                          <pre className='whitespace-pre-wrap overflow-x-auto'>
                            {typeof result.data === 'object'
                              ? JSON.stringify(result.data, null, 2)
                              : result.data}
                          </pre>
                        </div>
                      )}

                      {result.error && (
                        <div className='mt-3 p-3 bg-red-100 rounded text-sm text-red-800'>
                          Erreur: {result.error}
                        </div>
                      )}
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className='bg-blue-50 p-6 rounded-lg'>
            <h2 className='text-xl font-semibold text-blue-900 mb-4'>
              📚 Instructions
            </h2>
            <ol className='text-blue-800 space-y-2 list-decimal pl-5'>
              <li>
                Cliquez sur <strong>"Créer Token de Test"</strong> pour générer
                un token JWT valide
              </li>
              <li>
                Cliquez sur <strong>"Tester les APIs"</strong> pour vérifier si
                les endpoints fonctionnent
              </li>
              <li>Consultez les résultats pour identifier les problèmes</li>
              <li>
                En cas de problème, cliquez sur{' '}
                <strong>"Effacer Données"</strong> puis recommencez
              </li>
            </ol>

            <div className='mt-4 p-3 bg-blue-100 rounded'>
              <p className='text-sm text-blue-900'>
                💡 <strong>Astuce:</strong> Cette page vous aide à diagnostiquer
                les problèmes d'authentification. Gardez la console du
                navigateur (F12) ouverte pour voir les détails des requêtes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
