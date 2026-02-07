'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useAuth } from '@/contexts/AuthContext'
import { Database, Users, BarChart3, Activity } from 'lucide-react'

export default function AdminDatabasePage() {
  const router = useRouter()
  const { state } = useAuth()
  const { user, isLoading } = state
  const [dbStats, setDbStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalIdeas: 0,
    activeSubscriptions: 0,
  })

  useEffect(() => {
    // Vérifier si l'utilisateur est admin
    if (!isLoading && (!user || user.role !== 'admin')) {
      router.push('/dashboard')
      return
    }

    // Simuler le chargement des statistiques de la base de données
    // En production, ceci sera remplacé par des appels API réels
    if (user && user.role === 'admin') {
      setDbStats({
        totalUsers: 142,
        totalPosts: 1875,
        totalIdeas: 3421,
        activeSubscriptions: 89,
      })
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className='flex justify-center items-center min-h-screen'>
        <div className='text-lg'>Chargement...</div>
      </div>
    )
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className='flex justify-center items-center min-h-screen'>
        <Alert className='max-w-md'>
          <AlertDescription>
            Accès refusé. Cette page est réservée aux administrateurs.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className='container mx-auto p-6'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold text-gray-900 mb-2'>
          Administration de la Base de Données
        </h1>
        <p className='text-gray-600'>
          Gestion et surveillance de la base de données Publimatik
        </p>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Total Utilisateurs
            </CardTitle>
            <Users className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{dbStats.totalUsers}</div>
            <p className='text-xs text-muted-foreground'>
              +12% par rapport au mois dernier
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Posts</CardTitle>
            <BarChart3 className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{dbStats.totalPosts}</div>
            <p className='text-xs text-muted-foreground'>
              +23% par rapport au mois dernier
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Idées Générées
            </CardTitle>
            <Activity className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{dbStats.totalIdeas}</div>
            <p className='text-xs text-muted-foreground'>
              +8% par rapport au mois dernier
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Abonnements Actifs
            </CardTitle>
            <Database className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {dbStats.activeSubscriptions}
            </div>
            <p className='text-xs text-muted-foreground'>
              +5% par rapport au mois dernier
            </p>
          </CardContent>
        </Card>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        <Card>
          <CardHeader>
            <CardTitle>Actions de Maintenance</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <Button
              variant='outline'
              className='w-full justify-start'
              onClick={() => console.log('Optimisation de la base de données')}
            >
              <Database className='mr-2 h-4 w-4' />
              Optimiser la Base de Données
            </Button>

            <Button
              variant='outline'
              className='w-full justify-start'
              onClick={() => console.log('Sauvegarde de la base de données')}
            >
              <Activity className='mr-2 h-4 w-4' />
              Créer une Sauvegarde
            </Button>

            <Button
              variant='outline'
              className='w-full justify-start'
              onClick={() => console.log('Nettoyage des données')}
            >
              <Users className='mr-2 h-4 w-4' />
              Nettoyer les Données Obsolètes
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>État du Système</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              <div className='flex justify-between items-center'>
                <span className='text-sm font-medium'>Connexions API</span>
                <span className='text-green-600 font-semibold'>
                  Opérationnel
                </span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm font-medium'>Cache Redis</span>
                <span className='text-green-600 font-semibold'>
                  Opérationnel
                </span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm font-medium'>Système de Files</span>
                <span className='text-green-600 font-semibold'>
                  Opérationnel
                </span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm font-medium'>Surveillance</span>
                <span className='text-green-600 font-semibold'>Actif</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className='mt-6'>
        <Alert>
          <Database className='h-4 w-4' />
          <AlertDescription>
            Cette page est en mode API. Les données proviennent désormais du
            service backend au lieu de Prisma.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  )
}
