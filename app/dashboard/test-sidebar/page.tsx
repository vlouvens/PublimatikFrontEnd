'use client'

import React from 'react'
import { useLocale } from '@/hooks/useLocale'
import { SimpleLanguageSwitcher } from '@/components/dashboard/simple-language-switcher'

export default function TestSidebarPage() {
  const { locale, t, isInitialized, userLanguage } = useLocale()

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Chargement des traductions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">
          🔧 Test Sidebar - Debug Traductions
        </h1>
        <p className="text-gray-600">
          Vérification que la sidebar utilise les bonnes traductions
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* État actuel */}
        <div className="bg-white p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">📊 État Actuel</h2>
          <div className="space-y-2 text-sm">
            <p><strong>Locale:</strong> {locale}</p>
            <p><strong>Initialisé:</strong> {isInitialized ? 'Oui' : 'Non'}</p>
            <p><strong>Langue API:</strong> {userLanguage || 'Non définie'}</p>
          </div>
        </div>

        {/* Sélecteur */}
        <div className="bg-white p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">🌐 Changer la Langue</h2>
          <SimpleLanguageSwitcher variant="outline" size="default" />
        </div>
      </div>

      {/* Test des traductions */}
      <div className="bg-white p-6 rounded-lg border">
        <h2 className="text-xl font-semibold mb-4">🧪 Test des Traductions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            'navigation.dashboard',
            'navigation.posts', 
            'navigation.analytics',
            'navigation.calendar',
            'navigation.settings',
            'navigation.ai',
            'navigation.templates',
            'navigation.ideas'
          ].map(key => (
            <div key={key} className="p-3 bg-gray-50 rounded border">
              <div className="text-xs text-gray-500 mb-1">{key}</div>
              <div className="font-medium">{t(key)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
        <h2 className="text-xl font-semibold text-blue-900 mb-4">
          📝 Instructions de Test
        </h2>
        <div className="text-blue-800 space-y-2">
          <p><strong>1.</strong> Changez la langue avec le sélecteur ci-dessus</p>
          <p><strong>2.</strong> Vérifiez que la sidebar change de langue</p>
          <p><strong>3.</strong> Vérifiez que les traductions ci-dessus changent</p>
          <p><strong>4.</strong> Retournez au dashboard principal pour vérifier</p>
        </div>
      </div>
    </div>
  )
}
