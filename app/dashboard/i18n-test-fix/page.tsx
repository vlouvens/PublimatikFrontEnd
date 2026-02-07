'use client'

import React from 'react'
import { useLocale } from '@/hooks/useLocale'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Loader2 } from 'lucide-react'

export default function I18nTestFixPage() {
  const { locale, setLocale, t, isInitialized, userLanguage } = useLocale()

  const handleLanguageChange = async (newLocale: 'en' | 'fr') => {
    if (isInitialized && newLocale !== locale) {
      try {
        await setLocale(newLocale)
      } catch (error) {
        console.error('Erreur lors du changement de langue:', error)
      }
    }
  }

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Initialisation des traductions...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          🌐 Test d'Internationalisation (Version Corrigée)
        </h1>
        <p className="text-xl text-gray-600">
          {t('dashboard.overview.description', 'Test du système multilingue')}
        </p>
      </div>
      
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🌐 Test Panel - Internationalisation
            <Badge variant={locale === 'en' ? 'default' : 'secondary'}>
              {locale.toUpperCase()}
            </Badge>
          </CardTitle>
          <CardDescription>
            Testez les traductions et le changement de langue en temps réel
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Informations sur la langue */}
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">
              📊 Informations sur la Langue
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-blue-800">Locale actuelle :</span>
                <Badge variant="outline" className="ml-2">{locale}</Badge>
              </div>
              <div>
                <span className="font-medium text-blue-800">Langue par défaut :</span>
                <Badge variant="outline" className="ml-2">en</Badge>
              </div>
              <div>
                <span className="font-medium text-blue-800">Langue API :</span>
                <Badge variant="outline" className="ml-2">
                  {userLanguage || 'Non définie'}
                </Badge>
              </div>
            </div>
          </div>

          {/* Language Switcher */}
          <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
            <span className="font-medium">Changer de langue :</span>
            <Button
              variant={locale === 'en' ? 'default' : 'outline'}
              onClick={() => handleLanguageChange('en')}
              size="sm"
              disabled={!isInitialized}
            >
              🇺🇸 English
            </Button>
            <Button
              variant={locale === 'fr' ? 'default' : 'outline'}
              onClick={() => handleLanguageChange('fr')}
              size="sm"
              disabled={!isInitialized}
            >
              🇫🇷 Français
            </Button>
          </div>

          <Separator />

          {/* Test des traductions */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Test des traductions :</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                'dashboard.title',
                'navigation.posts', 
                'navigation.analytics',
                'ai.title',
                'calendar.title',
                'profile.title'
              ].map(key => (
                <div key={key} className="p-3 border rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">{key}</div>
                  <div className="font-medium">{t(key)}</div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Test avec paramètres */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Test avec paramètres :</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-3 border rounded-lg">
                <div className="text-xs text-muted-foreground mb-1">
                  common.time_ago.minutes
                </div>
                <div className="font-medium">
                  {t('common.time_ago.minutes', '5 minutes ago').replace('{count}', '5')}
                </div>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <h3 className="text-lg font-semibold text-green-900 mb-3">
              ✅ Test Complet de l'Internationalisation
            </h3>
            <div className="text-sm text-green-800 space-y-2">
              <p><strong>1. Changement de langue :</strong> Utilisez les boutons ci-dessus</p>
              <p><strong>2. Persistance :</strong> Rechargez la page pour vérifier</p>
              <p><strong>3. API utilisateur :</strong> Langue récupérée depuis l'API</p>
              <p><strong>4. Fallback :</strong> Anglais utilisé par défaut</p>
              <p><strong>5. Synchronisation :</strong> Sauvegardé localement et dans l'API</p>
            </div>
          </div>
          
          {/* Status de debug */}
          <div className="p-4 bg-gray-50 rounded-lg border">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              🐛 Informations de Debug
            </h3>
            <div className="text-sm text-gray-700 space-y-1">
              <p><strong>isInitialized:</strong> {isInitialized ? 'true' : 'false'}</p>
              <p><strong>Locale:</strong> {locale}</p>
              <p><strong>UserLanguage:</strong> {userLanguage || 'null'}</p>
              <p><strong>Timestamp:</strong> {new Date().toLocaleTimeString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
