'use client'

import { useEffect, useState } from 'react'

export default function StatusPage() {
  const [status, setStatus] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await fetch('/api/users/me')
        const data = await response.json()

        setStatus({
          status: response.status,
          data: data,
          success: response.ok,
        })
      } catch (error) {
        setStatus({
          status: 'ERROR',
          error: error instanceof Error ? error.message : 'Erreur inconnue',
          success: false,
        })
      } finally {
        setLoading(false)
      }
    }

    checkStatus()
  }, [])

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4'></div>
          <p>Vérification du statut...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-50 py-12 px-4'>
      <div className='max-w-2xl mx-auto'>
        <div className='bg-white rounded-lg shadow-lg p-8'>
          <h1 className='text-3xl font-bold text-center mb-8'>
            🔍 Statut de l'Authentification
          </h1>

          <div
            className={`p-6 rounded-lg mb-6 ${
              status.success
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            <div className='flex items-center mb-4'>
              <div
                className={`w-4 h-4 rounded-full mr-3 ${
                  status.success ? 'bg-green-500' : 'bg-red-500'
                }`}
              ></div>
              <span className='text-lg font-semibold'>
                Statut: {status.status}
              </span>
            </div>

            <div className='bg-white p-4 rounded border'>
              <pre className='text-sm overflow-x-auto'>
                {JSON.stringify(status.data || status.error, null, 2)}
              </pre>
            </div>
          </div>

          {!status.success && (
            <div className='bg-blue-50 p-6 rounded-lg border border-blue-200'>
              <h3 className='font-semibold text-blue-900 mb-3'>
                🛠️ Solutions :
              </h3>
              <ol className='list-decimal pl-5 text-blue-800 space-y-2'>
                <li>
                  Allez sur{' '}
                  <a
                    href='/auth-test'
                    className='underline hover:text-blue-600'
                  >
                    /auth-test
                  </a>
                </li>
                <li>Cliquez sur "Créer Token de Test"</li>
                <li>Rechargez cette page</li>
                <li>Le statut devrait passer au vert ✅</li>
              </ol>
            </div>
          )}

          {status.success && (
            <div className='bg-green-50 p-6 rounded-lg border border-green-200'>
              <h3 className='font-semibold text-green-900 mb-3'>🎉 Succès !</h3>
              <p className='text-green-800'>
                L'authentification fonctionne correctement. Votre profil devrait
                maintenant être accessible !
              </p>
              <div className='mt-4'>
                <a
                  href='/dashboard/profile'
                  className='bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg inline-block transition-colors'
                >
                  Accéder au Profil →
                </a>
              </div>
            </div>
          )}

          <div className='mt-8 text-center text-gray-600'>
            <button
              onClick={() => window.location.reload()}
              className='bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors'
            >
              🔄 Actualiser le Test
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
