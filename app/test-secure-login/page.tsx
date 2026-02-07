'use client'

import { useState } from 'react'
import { useSecureAuth } from '@/contexts/SecureAuthContext'

export default function TestLoginPage() {
  const { login, user, isAuthenticated, isLoading } = useSecureAuth()
  const [email, setEmail] = useState('admin@publimatik.com')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState<string | null>(null)
  const [loginLoading, setLoginLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setError(null)
      setLoginLoading(true)
      console.log('🔄 Tentative de connexion avec:', email)

      await login(email, password)

      console.log('✅ Connexion réussie !')
    } catch (err: any) {
      console.error('❌ Erreur de connexion:', err)
      setError(err.message || 'Erreur de connexion')
    } finally {
      setLoginLoading(false)
    }
  }

  return (
    <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif' }}>
      <h1>🧪 Test de Connexion Sécurisée</h1>

      <div
        style={{
          marginBottom: '2rem',
          padding: '1rem',
          backgroundColor: '#f5f5f5',
        }}
      >
        <h3>État d'authentification :</h3>
        <p>Authentifié: {isAuthenticated ? '✅ Oui' : '❌ Non'}</p>
        <p>Chargement: {isLoading ? '⏳ Oui' : '✅ Non'}</p>
        {user && (
          <div>
            <p>Utilisateur: {user.email}</p>
            <p>Rôle: {user.role}</p>
          </div>
        )}
      </div>

      {!isAuthenticated && (
        <form onSubmit={handleLogin} style={{ maxWidth: '400px' }}>
          <div style={{ marginBottom: '1rem' }}>
            <label>Email:</label>
            <input
              type='email'
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem',
                marginTop: '0.5rem',
                fontSize: '1rem',
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Mot de passe:</label>
            <input
              type='password'
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem',
                marginTop: '0.5rem',
                fontSize: '1rem',
              }}
            />
          </div>

          {error && (
            <div
              style={{
                color: 'red',
                backgroundColor: '#ffebee',
                padding: '0.5rem',
                marginBottom: '1rem',
                borderRadius: '4px',
              }}
            >
              ❌ {error}
            </div>
          )}

          <button
            type='submit'
            disabled={loginLoading}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: loginLoading ? '#ccc' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: loginLoading ? 'not-allowed' : 'pointer',
            }}
          >
            {loginLoading ? '⏳ Connexion...' : '🔑 Se connecter'}
          </button>
        </form>
      )}

      {isAuthenticated && (
        <div>
          <p style={{ color: 'green', fontSize: '1.2rem' }}>
            ✅ Vous êtes connecté avec succès !
          </p>
          <button
            onClick={() => (window.location.href = '/dashboard')}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: 'pointer',
            }}
          >
            📊 Aller au Dashboard
          </button>
        </div>
      )}
    </div>
  )
}
