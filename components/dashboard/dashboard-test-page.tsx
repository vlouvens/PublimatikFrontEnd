/**
 * Exemple d'utilisation des composants de dashboard optimisés
 *
 * Ce fichier montre comment utiliser les nouveaux composants
 * pour éviter l'erreur "Maximum update depth exceeded"
 */

'use client'

import { useState } from 'react'
import { DashboardWrapper } from '@/components/dashboard/dashboard-wrapper'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function DashboardTestPage() {
  const [variant, setVariant] = useState<'modern' | 'classic'>('modern')

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Header de test */}
      <div className='bg-white border-b p-4 mb-6'>
        <div className='max-w-7xl mx-auto flex items-center justify-between'>
          <h1 className='text-2xl font-bold'>Test Dashboard Optimisé</h1>
          <div className='flex gap-2'>
            <Button
              variant={variant === 'modern' ? 'default' : 'outline'}
              onClick={() => setVariant('modern')}
            >
              Dashboard Moderne
            </Button>
            <Button
              variant={variant === 'classic' ? 'default' : 'outline'}
              onClick={() => setVariant('classic')}
            >
              Dashboard Classique
            </Button>
          </div>
        </div>
      </div>

      {/* Informations sur les optimisations */}
      <div className='max-w-7xl mx-auto mb-6 px-4'>
        <Card className='bg-green-50 border-green-200'>
          <CardHeader>
            <CardTitle className='text-green-800 flex items-center gap-2'>
              ✅ Optimisations appliquées
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div>
                <h4 className='font-medium text-green-800 mb-2'>
                  Performance :
                </h4>
                <ul className='text-green-700 text-sm space-y-1'>
                  <li>• Mémorisation avec useMemo</li>
                  <li>• Composants mémorisés avec React.memo</li>
                  <li>• Données statiques optimisées</li>
                  <li>• Configuration centralisée</li>
                </ul>
              </div>
              <div>
                <h4 className='font-medium text-green-800 mb-2'>Fiabilité :</h4>
                <ul className='text-green-700 text-sm space-y-1'>
                  <li>• ErrorBoundary pour les graphiques</li>
                  <li>• Animations désactivées</li>
                  <li>• Gestion d'erreur gracieuse</li>
                  <li>• Suspense avec skeleton</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dashboard principal */}
      <div className='max-w-7xl mx-auto'>
        <DashboardWrapper variant={variant} />
      </div>

      {/* Footer de test */}
      <div className='mt-12 p-6 bg-white border-t'>
        <div className='max-w-7xl mx-auto text-center text-gray-600'>
          <p>
            Si vous ne voyez plus l'erreur "Maximum update depth exceeded", la
            correction fonctionne ! 🎉
          </p>
          <p className='mt-2 text-sm'>
            Consultez la console développeur pour vérifier l'absence d'erreurs
            React.
          </p>
        </div>
      </div>
    </div>
  )
}
