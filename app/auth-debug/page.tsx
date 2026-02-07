'use client'

import { useState, useEffect } from 'react'
import {
  getCookie,
  setCookie,
  deleteCookie,
  getAllCookies,
} from '@/lib/cookie-utils'

interface TestResult {
  endpoint: string
  status: 'success' | 'error' | 'pending'
  message: string
  data?: any
}

export default function AuthTestPage() {
  const [results, setResults] = useState<TestResult[]>([])
  const [cookies, setCookies] = useState<any>({})
  const [testToken, setTestToken] = useState('')
  const [testRefreshToken, setTestRefreshToken] = useState('')

  useEffect(() => {
    loadCookies()
  }, [])

  const loadCookies = () => {
    const allCookies = getAllCookies()
    setCookies(allCookies)
    setTestToken(getCookie('access_token') || '')
    setTestRefreshToken(getCookie('refresh_token') || '')
  }

  const addResult = (result: TestResult) => {
    setResults(prev => [
      ...prev,
      { ...result, timestamp: new Date().toISOString() },
    ])
  }

  const clearResults = () => {
    setResults([])
  }

  const testEndpoint = async (endpoint: string, method: string, body?: any) => {
    addResult({ endpoint, status: 'pending', message: 'Test en cours...' })

    try {
      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${testToken}`,
        },
        ...(body && { body: JSON.stringify(body) }),
      })

      const data = await response.json()

      if (response.ok) {
        addResult({
          endpoint,
          status: 'success',
          message: `✅ ${response.status}: ${data.message || 'Succès'}`,
          data,
        })
      } else {
        addResult({
          endpoint,
          status: 'error',
          message: `❌ ${response.status}: ${data.error || data.message || 'Erreur'}`,
          data,
        })
      }

      // Recharger les cookies après chaque test
      loadCookies()
    } catch (error: any) {
      addResult({
        endpoint,
        status: 'error',
        message: `❌ Erreur réseau: ${error.message}`,
      })
    }
  }

  const createTestTokens = async () => {
    try {
      addResult({
        endpoint: 'Token Creation',
        status: 'pending',
        message: 'Génération de vrais tokens JWT...',
      })

      const response = await fetch('/api/test/create-tokens', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'admin@publimatik.com',
          userId: 'admin-test-id',
          role: 'admin',
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setTestToken(data.accessToken)
        setTestRefreshToken(data.refreshToken)
        loadCookies()

        addResult({
          endpoint: 'Token Creation',
          status: 'success',
          message: '✅ Vrais tokens JWT créés avec succès',
          data,
        })
      } else {
        addResult({
          endpoint: 'Token Creation',
          status: 'error',
          message: `❌ Erreur lors de la création: ${data.error}`,
        })
      }
    } catch (error: any) {
      addResult({
        endpoint: 'Token Creation',
        status: 'error',
        message: `❌ Erreur réseau: ${error.message}`,
      })
    }
  }

  const clearAllCookies = () => {
    deleteCookie('access_token')
    deleteCookie('refresh_token')
    deleteCookie('auth_token')
    setTestToken('')
    setTestRefreshToken('')
    loadCookies()

    addResult({
      endpoint: 'Cookie Cleanup',
      status: 'success',
      message: '✅ Tous les cookies supprimés',
    })
  }

  return (
    <div className='min-h-screen bg-gray-50 p-6'>
      <div className='max-w-6xl mx-auto'>
        <h1 className='text-3xl font-bold mb-6 text-gray-800'>
          🔧 Test d'authentification Publimatik
        </h1>

        {/* État des cookies */}
        <div className='bg-white rounded-lg shadow-md p-6 mb-6'>
          <h2 className='text-xl font-semibold mb-4'>🍪 État des cookies</h2>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <h3 className='font-medium text-gray-700 mb-2'>
                Cookies disponibles :
              </h3>
              <pre className='bg-gray-100 p-3 rounded text-sm overflow-auto'>
                {JSON.stringify(cookies, null, 2)}
              </pre>
            </div>
            <div>
              <h3 className='font-medium text-gray-700 mb-2'>
                Tokens actifs :
              </h3>
              <div className='space-y-2'>
                <div>
                  <strong>Access Token :</strong>
                  <div className='bg-gray-100 p-2 rounded text-sm break-all'>
                    {testToken || 'Aucun'}
                  </div>
                </div>
                <div>
                  <strong>Refresh Token :</strong>
                  <div className='bg-gray-100 p-2 rounded text-sm break-all'>
                    {testRefreshToken || 'Aucun'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className='flex space-x-4 mt-4'>
            <button
              onClick={createTestTokens}
              className='bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600'
            >
              Créer des tokens de test
            </button>
            <button
              onClick={clearAllCookies}
              className='bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600'
            >
              Supprimer tous les cookies
            </button>
            <button
              onClick={loadCookies}
              className='bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600'
            >
              Recharger
            </button>
          </div>
        </div>

        {/* Tests d'endpoints */}
        <div className='bg-white rounded-lg shadow-md p-6 mb-6'>
          <h2 className='text-xl font-semibold mb-4'>🚀 Tests d'endpoints</h2>

          <div className='grid grid-cols-2 md:grid-cols-3 gap-4 mb-4'>
            <button
              onClick={() => testEndpoint('/api/users/me', 'GET')}
              className='bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600'
            >
              GET /api/users/me
            </button>

            <button
              onClick={() => testEndpoint('/api/users/me/stats', 'GET')}
              className='bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600'
            >
              GET /api/users/me/stats
            </button>

            <button
              onClick={() => testEndpoint('/api/users/me/preferences', 'GET')}
              className='bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600'
            >
              GET /api/users/me/preferences
            </button>

            <button
              onClick={() =>
                testEndpoint('/api/test/create-tokens', 'POST', {
                  email: 'admin@publimatik.com',
                  userId: 'admin-test-id',
                  role: 'admin',
                })
              }
              className='bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600'
            >
              POST /api/test/create-tokens
            </button>

            <button
              onClick={() =>
                testEndpoint('/api/auth/refresh-token', 'POST', {
                  refreshToken: testRefreshToken,
                  token: testToken,
                })
              }
              className='bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600'
            >
              POST /api/auth/refresh-token
            </button>

            <button
              onClick={() =>
                testEndpoint('/api/auth/logout', 'POST', {
                  refreshToken: testRefreshToken,
                  token: testToken,
                })
              }
              className='bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600'
            >
              POST /api/auth/logout
            </button>
          </div>

          <button
            onClick={clearResults}
            className='bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600'
          >
            Effacer les résultats
          </button>
        </div>

        {/* Résultats des tests */}
        <div className='bg-white rounded-lg shadow-md p-6'>
          <h2 className='text-xl font-semibold mb-4'>📊 Résultats des tests</h2>

          {results.length === 0 ? (
            <p className='text-gray-500'>Aucun test effectué</p>
          ) : (
            <div className='space-y-3'>
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-l-4 ${
                    result.status === 'success'
                      ? 'bg-green-50 border-green-500'
                      : result.status === 'error'
                        ? 'bg-red-50 border-red-500'
                        : 'bg-yellow-50 border-yellow-500'
                  }`}
                >
                  <div className='flex justify-between items-start'>
                    <div>
                      <h3 className='font-semibold'>{result.endpoint}</h3>
                      <p className='text-sm'>{result.message}</p>
                      {result.data && (
                        <details className='mt-2'>
                          <summary className='cursor-pointer text-sm text-gray-600'>
                            Voir les données
                          </summary>
                          <pre className='bg-gray-100 p-2 rounded mt-1 text-xs overflow-auto'>
                            {JSON.stringify(result.data, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className='bg-blue-50 rounded-lg p-6 mt-6'>
          <h2 className='text-xl font-semibold mb-4 text-blue-800'>
            📋 Instructions
          </h2>
          <ol className='list-decimal list-inside space-y-2 text-blue-700'>
            <li>
              Cliquez sur "Créer des tokens de test" pour simuler des tokens
              d'authentification
            </li>
            <li>
              Testez les différents endpoints pour voir s'ils fonctionnent
            </li>
            <li>Vérifiez que les cookies sont correctement définis et lus</li>
            <li>Les erreurs 401 indiquent des problèmes d'authentification</li>
            <li>Les erreurs 500 indiquent des problèmes serveur</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
