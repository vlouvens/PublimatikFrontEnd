'use client'

import { useState } from 'react'
import { useSecureAuth } from '@/contexts/SecureAuthContext'

export default function QuickTestLoginPage() {
  const { login, user, isAuthenticated, isLoading } = useSecureAuth()
  const [error, setError] = useState<string | null>(null)
  const [loginLoading, setLoginLoading] = useState(false)

  const handleQuickLogin = async () => {
    try {
      setError(null)
      setLoginLoading(true)

      console.log('🚀 Connexion rapide avec identifiants pré-définis')
      console.log('📧 Email: admin@publimatik.com')
      console.log('🔑 Password: admin123')

      await login('admin@publimatik.com', 'admin123')

      console.log('✅ Connexion rapide réussie !')
    } catch (err: any) {
      console.error('❌ Erreur connexion rapide:', err)
      setError(err.message || 'Erreur de connexion rapide')
    } finally {
      setLoginLoading(false)
    }
  }

  if (isAuthenticated) {
    return (
      <div
        style={{
          padding: '2rem',
          textAlign: 'center',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        <h1 style={{ color: 'green' }}>✅ Vous êtes connecté !</h1>
        <p>
          Utilisateur: <strong>{user?.email}</strong>
        </p>
        <p>
          Rôle: <strong>{user?.role}</strong>
        </p>

        <div style={{ marginTop: '2rem' }}>
          <button
            onClick={() => (window.location.href = '/dashboard')}
            style={{
              padding: '1rem 2rem',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: 'pointer',
              marginRight: '1rem',
            }}
          >
            📊 Aller au Dashboard
          </button>

          <button
            onClick={() => (window.location.href = '/login')}
            style={{
              padding: '1rem 2rem',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: 'pointer',
            }}
          >
            🔐 Page de Connexion Normale
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        padding: '2rem',
        textAlign: 'center',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <h1>🧪 Test Rapide de Connexion</h1>
      <p>Cette page utilise les identifiants pré-configurés</p>

      <div
        style={{
          backgroundColor: '#f8f9fa',
          padding: '1rem',
          borderRadius: '4px',
          margin: '1rem 0',
          border: '1px solid #dee2e6',
        }}
      >
        <strong>Identifiants utilisés :</strong>
        <br />
        📧 Email: admin@publimatik.com
        <br />
        🔑 Mot de passe: admin123
      </div>

      {error && (
        <div
          style={{
            color: 'red',
            backgroundColor: '#ffebee',
            padding: '1rem',
            marginBottom: '1rem',
            borderRadius: '4px',
            border: '1px solid #f44336',
          }}
        >
          ❌ {error}
        </div>
      )}

      <button
        onClick={handleQuickLogin}
        disabled={loginLoading || isLoading}
        style={{
          padding: '1rem 2rem',
          backgroundColor: loginLoading ? '#ccc' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          fontSize: '1.2rem',
          cursor: loginLoading ? 'not-allowed' : 'pointer',
          marginBottom: '1rem',
        }}
      >
        {loginLoading ? '⏳ Connexion...' : '🚀 Connexion Rapide'}
      </button>

      <div style={{ marginTop: '2rem' }}>
        <a
          href='/login'
          style={{
            color: '#007bff',
            textDecoration: 'none',
            fontSize: '0.9rem',
          }}
        >
          ← Retour à la page de connexion normale
        </a>
      </div>
    </div>
  )
}
