'use client'

import React from 'react'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { GlobalLanguageSwitcher } from '@/components/ui/global-language-switcher'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Settings, Users, BarChart3, Calendar, FileText, Lightbulb } from 'lucide-react'

export default function TestCompleteI18nPage() {
  const { locale, t, isInitialized, userLanguage } = useGlobalLocale()

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>🔄 {t('common.loading', 'Chargement...')}</p>
        </div>
      </div>
    )
  }

  const testSections = [
    {
      title: 'Dashboard Principal',
      icon: BarChart3,
      tests: [
        { key: 'dashboard.title', expected: 'Dashboard' },
        { key: 'dashboard.overview.title', expected: 'Vue d\'ensemble' },
        { key: 'dashboard.overview.description', expected: 'Découvrez les performances...' },
        { key: 'dashboard.welcome_default', expected: 'Bienvenue sur votre dashboard 👋' },
        { key: 'dashboard.insights.title', expected: 'Insights IA' },
        { key: 'dashboard.quick_actions.title', expected: 'Actions rapides' },
      ]
    },
    {
      title: 'Assistant IA',
      icon: Lightbulb,
      tests: [
        { key: 'pages.ai_assistant.title', expected: 'Assistant Créatif IA' },
        { key: 'pages.ai_assistant.subtitle', expected: 'Prêt à créer du contenu exceptionnel' },
        { key: 'pages.ai_assistant.conversation', expected: 'Conversation' },
        { key: 'pages.ai_assistant.ai_active', expected: 'IA Active' },
        { key: 'pages.ai_assistant.placeholder', expected: 'Tapez votre message ici... ✨' },
      ]
    },
    {
      title: 'Navigation',
      icon: Calendar,
      tests: [
        { key: 'navigation.dashboard', expected: 'Dashboard' },
        { key: 'navigation.posts', expected: 'Posts' },
        { key: 'navigation.analytics', expected: 'Analytics' },
        { key: 'navigation.calendar', expected: 'Calendrier' },
        { key: 'navigation.settings', expected: 'Paramètres' },
      ]
    },
    {
      title: 'Paramètres',
      icon: Settings,
      tests: [
        { key: 'pages.settings.title', expected: 'Paramètres' },
        { key: 'pages.settings.general.title', expected: 'Général' },
        { key: 'pages.settings.general.language', expected: 'Langue' },
        { key: 'pages.settings.general.theme', expected: 'Thème' },
        { key: 'pages.settings.security.title', expected: 'Sécurité' },
      ]
    },
    {
      title: 'Statistiques',
      icon: BarChart3,
      tests: [
        { key: 'pages.stats.total_posts', expected: 'Posts totaux' },
        { key: 'pages.stats.scheduled_posts', expected: 'Posts planifiés' },
        { key: 'pages.stats.published_posts', expected: 'Posts publiés' },
        { key: 'pages.stats.global_performance', expected: 'Performance globale' },
      ]
    },
    {
      title: 'Actions Communes',
      icon: Users,
      tests: [
        { key: 'common.save', expected: 'Enregistrer' },
        { key: 'common.cancel', expected: 'Annuler' },
        { key: 'common.edit', expected: 'Modifier' },
        { key: 'common.delete', expected: 'Supprimer' },
        { key: 'common.loading', expected: 'Chargement...' },
      ]
    },
  ]

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">
          🧪 Test Complet d'Internationalisation
        </h1>
        <p className="text-gray-600 mb-6">
          Vérification complète de toutes les traductions du projet
        </p>
        <div className="flex justify-center">
          <GlobalLanguageSwitcher size="default" />
        </div>
      </div>

      {/* État Global */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            📊 État Global du Système
            <Badge variant={locale === 'fr' ? 'default' : 'secondary'}>
              {locale.toUpperCase()}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{locale}</div>
              <div className="text-sm text-gray-500">Locale Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {isInitialized ? '✅' : '❌'}
              </div>
              <div className="text-sm text-gray-500">Initialisé</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {userLanguage || 'N/A'}
              </div>
              <div className="text-sm text-gray-500">Langue API</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {testSections.reduce((acc, section) => acc + section.tests.length, 0)}
              </div>
              <div className="text-sm text-gray-500">Tests Totaux</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tests par Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {testSections.map((section, index) => {
          const Icon = section.icon
          const validTests = section.tests.filter(test => {
            const translation = t(test.key, test.expected)
            return translation !== test.key // Si la traduction existe
          })
          
          return (
            <Card key={index} className="h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Icon className="h-5 w-5 text-blue-600" />
                  {section.title}
                  <Badge variant={validTests.length === section.tests.length ? 'default' : 'destructive'}>
                    {validTests.length}/{section.tests.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {section.tests.map((test, testIndex) => {
                    const translation = t(test.key, test.expected)
                    const isValid = translation !== test.key
                    
                    return (
                      <div key={testIndex} className={`p-3 rounded border ${
                        isValid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                      }`}>
                        <div className="flex items-center justify-between">
                          <code className="text-xs text-gray-500">{test.key}</code>
                          <span className={`text-xs ${isValid ? 'text-green-600' : 'text-red-600'}`}>
                            {isValid ? '✅' : '❌'}
                          </span>
                        </div>
                        <div className="mt-1 font-medium">
                          {translation}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Test de Paramètres */}
      <Card>
        <CardHeader>
          <CardTitle>🎛️ Test des Paramètres avec Valeurs Dynamiques</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <strong>Message avec nom :</strong><br />
              {t('pages.dashboard.welcome', 'Bienvenue, {name} !', { name: 'John Doe' })}
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <strong>Traduction d'activité :</strong><br />
              {t('pages.activity.published_on', 'Publié le')} 15 janvier 2024
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <strong>Actions rapides :</strong><br />
              {t('dashboard.quick_actions.new_post', 'Nouveau post')} | {t('dashboard.quick_actions.schedule', 'Programmer')}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="bg-yellow-50 border-yellow-200">
        <CardHeader>
          <CardTitle className="text-yellow-800">
            📋 Instructions de Test
          </CardTitle>
        </CardHeader>
        <CardContent className="text-yellow-700">
          <ol className="list-decimal list-inside space-y-2">
            <li>Changez la langue avec le sélecteur en haut de page</li>
            <li>Vérifiez que tous les badges sont verts (✅)</li>
            <li>Testez la navigation vers d'autres pages</li>
            <li>Vérifiez que la sidebar change de langue</li>
            <li>Rechargez la page pour tester la persistance</li>
            <li>Naviguez vers /dashboard/ai-assistant pour tester l'IA</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}
