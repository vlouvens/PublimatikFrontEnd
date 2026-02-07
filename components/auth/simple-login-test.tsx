'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/axios'

export function SimpleLoginTest() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleLogin = async () => {
    try {
      setIsLoading(true)
      setMessage('🔄 Connexion en cours...')

      const response = await api.post('/api/auth/login', {
        email: 'admin@publimatik.com',
        password: 'Admin123!',
      })

      setMessage(`✅ Réponse API: ${JSON.stringify(response.data, null, 2)}`)

      if (response.data && response.data.success) {
        setMessage('🎉 Connexion réussie! Redirection vers dashboard...')
        
        // Test de différentes méthodes de redirection
        setTimeout(() => {
          setMessage('🔄 Tentative de redirection avec router.push...')
          router.push('/dashboard')
        }, 1000)
        
        setTimeout(() => {
          setMessage('🔄 Tentative de redirection avec window.location...')
          window.location.href = '/dashboard'
        }, 3000)
      } else {
        setMessage('❌ Échec de connexion: ' + JSON.stringify(response.data))
      }
    } catch (err: any) {
      setMessage('❌ Erreur: ' + err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-6">🧪 Test Simple de Connexion</h1>
        
        <button
          onClick={handleLogin}
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Connexion...' : 'Se connecter (admin@publimatik.com)'}
        </button>

        <div className="mt-6 p-4 bg-gray-100 rounded-lg">
          <h3 className="font-semibold mb-2">État:</h3>
          <pre className="text-sm whitespace-pre-wrap">{message}</pre>
        </div>

        <div className="mt-4 space-y-2">
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full bg-green-600 text-white py-2 px-4 rounded font-medium hover:bg-green-700"
          >
            🏠 Aller directement au Dashboard
          </button>
          
          <button
            onClick={() => window.location.href = '/dashboard'}
            className="w-full bg-purple-600 text-white py-2 px-4 rounded font-medium hover:bg-purple-700"
          >
            🌐 Dashboard via window.location
          </button>
        </div>
      </div>
    </div>
  )
}
