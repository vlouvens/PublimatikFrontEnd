'use client'

import React from 'react'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { GlobalLanguageSwitcher } from '@/components/ui/global-language-switcher'

export default function TestGlobalI18nPage() {
  const { locale, t, isInitialized, userLanguage, setLocale } = useGlobalLocale()

  const testDirectChange = async () => {
    const newLocale = locale === 'en' ? 'fr' : 'en'
    console.log(`🔄 Test changement direct: ${locale} → ${newLocale}`)
    await setLocale(newLocale)
  }

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>🔄 Initialisation du système global...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">
          🌍 Test Système Global d'Internationalisation
        </h1>
        <p className="text-gray-600">
          Système centralisé avec état partagé (Singleton Pattern)
        </p>
      </div>

      {/* État Global */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border">
        <h2 className="text-2xl font-bold mb-4">📊 État Global Actuel</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded shadow">
            <div className="text-sm text-gray-500">Locale Active</div>
            <div className="text-2xl font-bold text-blue-600">{locale}</div>
          </div>
          <div className="bg-white p-4 rounded shadow">
            <div className="text-sm text-gray-500">Initialisé</div>
            <div className="text-2xl font-bold text-green-600">
              {isInitialized ? '✅' : '❌'}
            </div>
          </div>
          <div className="bg-white p-4 rounded shadow">
            <div className="text-sm text-gray-500">Langue API</div>
            <div className="text-2xl font-bold text-purple-600">
              {userLanguage || 'N/A'}
            </div>
          </div>
          <div className="bg-white p-4 rounded shadow">
            <div className="text-sm text-gray-500">Timestamp</div>
            <div className="text-lg font-bold text-gray-600">
              {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>

      {/* Contrôles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sélecteur Global */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h3 className="text-xl font-semibold mb-4">🎛️ Sélecteur Global</h3>
          <div className="space-y-4">
            <GlobalLanguageSwitcher size="default" />
            <button 
              onClick={testDirectChange}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              🔄 Test Changement Direct
            </button>
          </div>
        </div>

        {/* Tests de Traduction */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h3 className="text-xl font-semibold mb-4">📝 Tests de Traduction</h3>
          <div className="space-y-2">
            {[
              'dashboard.title',
              'navigation.dashboard',
              'navigation.posts',
              'navigation.settings'
            ].map(key => (
              <div key={key} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span className="text-sm text-gray-600">{key}</span>
                <span className="font-medium">{t(key)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Test Sidebar en Temps Réel */}
      <div className="bg-white p-6 rounded-lg border shadow-sm">
        <h3 className="text-xl font-semibold mb-4">🧪 Aperçu Sidebar</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { key: 'navigation.dashboard', icon: '🏠' },
            { key: 'navigation.posts', icon: '📝' },
            { key: 'navigation.analytics', icon: '📊' },
            { key: 'navigation.calendar', icon: '📅' },
            { key: 'navigation.settings', icon: '⚙️' },
            { key: 'navigation.ai', icon: '🤖' },
            { key: 'navigation.templates', icon: '📋' },
            { key: 'navigation.ideas', icon: '💡' }
          ].map(item => (
            <div key={item.key} className="flex items-center gap-2 p-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
              <span className="text-lg">{item.icon}</span>
              <span className="font-medium text-sm">{t(item.key)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
        <h3 className="text-xl font-semibold text-yellow-800 mb-4">
          📋 Instructions de Test
        </h3>
        <div className="text-yellow-700 space-y-2">
          <p><strong>1.</strong> Utilisez le sélecteur global ci-dessus</p>
          <p><strong>2.</strong> Observez que TOUTE la page change instantanément</p>
          <p><strong>3.</strong> Vérifiez la sidebar dans la navigation de gauche</p>
          <p><strong>4.</strong> Testez le bouton "Changement Direct"</p>
          <p><strong>5.</strong> Rechargez la page pour vérifier la persistance</p>
          <p><strong>6.</strong> Naviguez vers d'autres pages du dashboard</p>
        </div>
      </div>

      {/* Debug Info */}
      <details className="bg-gray-50 p-4 rounded border">
        <summary className="font-semibold cursor-pointer">🔍 Informations de Debug</summary>
        <div className="mt-4 text-sm space-y-2">
          <p><strong>URL:</strong> {typeof window !== 'undefined' ? window.location.href : 'N/A'}</p>
          <p><strong>User Agent:</strong> {typeof window !== 'undefined' ? navigator.userAgent.slice(0, 50) + '...' : 'N/A'}</p>
          <p><strong>Langue Navigateur:</strong> {typeof window !== 'undefined' ? navigator.language : 'N/A'}</p>
          <p><strong>localStorage:</strong> {typeof window !== 'undefined' ? localStorage.getItem('preferred-locale') || 'Non défini' : 'N/A'}</p>
        </div>
      </details>
    </div>
  )
}
