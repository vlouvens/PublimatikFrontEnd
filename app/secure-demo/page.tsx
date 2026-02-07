/**
 * Page de démonstration - Intégration sécurisée API Publimatik
 * Exemple complet d'utilisation selon le guide frontend developer
 */

'use client'

import { useState } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Shield,
  Zap,
  Users,
} from 'lucide-react'
import { SecurePostCreator, SecurePostsList } from '@/components/SecureApiDemo'
import {
  useAuth,
  useSubscription,
  useAnalytics,
  useCache,
  useApiConfig,
} from '@/hooks/usePublimatikApi'
import publimatikApi from '@/lib/publimatik-api'

export default function SecureIntegrationDemoPage() {
  const [testResults, setTestResults] = useState<{
    [key: string]: { status: 'pending' | 'success' | 'error'; message: string }
  }>({})

  const { user, isAuthenticated } = useAuth()
  const { data: subscription } = useSubscription()
  const { data: analytics } = useAnalytics({ period: 'week' })
  const { clearCache, getCacheSize } = useCache()
  const { setEnvironment } = useApiConfig()

  const runSecurityTest = async (
    testName: string,
    testFn: () => Promise<void>
  ) => {
    setTestResults(prev => ({
      ...prev,
      [testName]: { status: 'pending', message: 'Test en cours...' },
    }))

    try {
      await testFn()
      setTestResults(prev => ({
        ...prev,
        [testName]: { status: 'success', message: 'Test réussi ✅' },
      }))
    } catch (error: any) {
      setTestResults(prev => ({
        ...prev,
        [testName]: {
          status: 'error',
          message: error.message || 'Erreur de test',
        },
      }))
    }
  }

  const securityTests = [
    {
      id: 'auth-check',
      name: "Vérification de l'authentification",
      description: 'Test de la validité du token JWT',
      test: async () => {
        const profile = await publimatikApi.getUserProfile()
        if (!profile.id) throw new Error('Profil utilisateur non valide')
      },
    },
    {
      id: 'rate-limit',
      name: 'Test du rate limiting',
      description: 'Vérification des limites de requêtes',
      test: async () => {
        const canMake = publimatikApi.canMakeRequest('/posts', 'GET')
        if (!canMake) throw new Error('Rate limit atteint')
      },
    },
    {
      id: 'quota-check',
      name: 'Vérification des quotas',
      description: "Test de l'accès aux fonctionnalités",
      test: async () => {
        const access = await publimatikApi.canUseFeature('create_post')
        if (!access.canUse && access.limit !== -1) {
          throw new Error(
            `Quota dépassé: ${access.currentUsage}/${access.limit}`
          )
        }
      },
    },
    {
      id: 'api-health',
      name: "Santé de l'API",
      description: "Test de connectivité avec l'API",
      test: async () => {
        const posts = await publimatikApi.getPosts({ page: 1, pageSize: 1 })
        if (!posts) throw new Error('API non accessible')
      },
    },
  ]

  return (
    <div className='container mx-auto py-8 space-y-8'>
      {/* Header */}
      <div className='text-center space-y-4'>
        <h1 className='text-4xl font-bold'>
          🔐 Démonstration Intégration Sécurisée
        </h1>
        <p className='text-xl text-muted-foreground max-w-2xl mx-auto'>
          Exemple complet d'intégration des APIs Publimatik avec toutes les
          bonnes pratiques de sécurité, validation et gestion d'erreurs.
        </p>
      </div>

      {/* Status Overview */}
      <div className='grid md:grid-cols-3 gap-4'>
        <Card>
          <CardHeader className='flex flex-row items-center space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Authentification
            </CardTitle>
            <Shield className='h-4 w-4 ml-auto' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {isAuthenticated ? (
                <span className='text-green-600'>✅ Connecté</span>
              ) : (
                <span className='text-red-600'>❌ Non connecté</span>
              )}
            </div>
            <p className='text-xs text-muted-foreground'>
              {user ? `${user.name} (${user.role})` : 'Aucun utilisateur'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Abonnement</CardTitle>
            <Zap className='h-4 w-4 ml-auto' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {subscription?.currentSubscription?.planId || 'Aucun'}
            </div>
            <p className='text-xs text-muted-foreground'>
              Statut: {subscription?.currentSubscription?.status || 'Inconnu'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Analytics</CardTitle>
            <Users className='h-4 w-4 ml-auto' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {analytics?.overview.publishedPosts || 0}
            </div>
            <p className='text-xs text-muted-foreground'>
              Posts publiés cette semaine
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue='demo' className='space-y-4'>
        <TabsList className='grid w-full grid-cols-4'>
          <TabsTrigger value='demo'>Démonstration</TabsTrigger>
          <TabsTrigger value='security'>Tests Sécurité</TabsTrigger>
          <TabsTrigger value='monitoring'>Monitoring</TabsTrigger>
          <TabsTrigger value='config'>Configuration</TabsTrigger>
        </TabsList>

        {/* Demo Tab */}
        <TabsContent value='demo' className='space-y-6'>
          <Alert>
            <Shield className='h-4 w-4' />
            <AlertTitle>Fonctionnalités Sécurisées Démontrées</AlertTitle>
            <AlertDescription>
              Cette démonstration montre l'utilisation complète des APIs avec
              validation, rate limiting, gestion d'erreurs et quotas en temps
              réel.
            </AlertDescription>
          </Alert>

          <div className='grid lg:grid-cols-2 gap-6'>
            {/* Création de Posts */}
            <div>
              <h3 className='text-2xl font-semibold mb-4'>
                Création de Posts Sécurisée
              </h3>
              <SecurePostCreator />
            </div>

            {/* Liste des Posts */}
            <div>
              <h3 className='text-2xl font-semibold mb-4'>Liste des Posts</h3>
              <SecurePostsList />
            </div>
          </div>
        </TabsContent>

        {/* Security Tests Tab */}
        <TabsContent value='security' className='space-y-6'>
          <div className='flex justify-between items-center'>
            <h3 className='text-2xl font-semibold'>Tests de Sécurité</h3>
            <Button
              onClick={() => {
                securityTests.forEach(test =>
                  runSecurityTest(test.id, test.test)
                )
              }}
              variant='outline'
            >
              Exécuter tous les tests
            </Button>
          </div>

          <div className='grid gap-4'>
            {securityTests.map(test => (
              <Card key={test.id}>
                <CardHeader>
                  <div className='flex items-center justify-between'>
                    <div>
                      <CardTitle className='text-lg'>{test.name}</CardTitle>
                      <CardDescription>{test.description}</CardDescription>
                    </div>
                    <div className='flex items-center gap-2'>
                      {testResults[test.id] && (
                        <>
                          {testResults[test.id].status === 'pending' && (
                            <Progress className='w-20' />
                          )}
                          {testResults[test.id].status === 'success' && (
                            <CheckCircle className='h-5 w-5 text-green-600' />
                          )}
                          {testResults[test.id].status === 'error' && (
                            <XCircle className='h-5 w-5 text-red-600' />
                          )}
                        </>
                      )}
                      <Button
                        size='sm'
                        variant='outline'
                        onClick={() => runSecurityTest(test.id, test.test)}
                      >
                        Tester
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                {testResults[test.id] && (
                  <CardContent>
                    <Alert
                      variant={
                        testResults[test.id].status === 'error'
                          ? 'destructive'
                          : 'default'
                      }
                    >
                      <AlertDescription>
                        {testResults[test.id].message}
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Monitoring Tab */}
        <TabsContent value='monitoring' className='space-y-6'>
          <h3 className='text-2xl font-semibold'>Monitoring & Cache</h3>

          <div className='grid md:grid-cols-2 gap-6'>
            <Card>
              <CardHeader>
                <CardTitle>Gestion du Cache</CardTitle>
                <CardDescription>
                  État actuel du cache local pour optimiser les performances
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='flex justify-between items-center'>
                  <span>Entrées en cache:</span>
                  <Badge>{getCacheSize()}</Badge>
                </div>

                <div className='flex gap-2'>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => clearCache('posts')}
                  >
                    Vider cache Posts
                  </Button>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => clearCache()}
                  >
                    Vider tout
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Métriques de Performance</CardTitle>
                <CardDescription>
                  Statistiques d'utilisation de l'API
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                {analytics && (
                  <>
                    <div className='flex justify-between'>
                      <span>Posts totaux:</span>
                      <span>{analytics.overview.totalPosts}</span>
                    </div>
                    <div className='flex justify-between'>
                      <span>Engagement moyen:</span>
                      <span>
                        {analytics.overview.avgEngagementRate.toFixed(2)}%
                      </span>
                    </div>
                    <div className='flex justify-between'>
                      <span>Reach total:</span>
                      <span>
                        {analytics.overview.reachTotal.toLocaleString()}
                      </span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Rate Limiting Status */}
          <Card>
            <CardHeader>
              <CardTitle>Status Rate Limiting</CardTitle>
              <CardDescription>
                Limites de requêtes par endpoint selon le guide API
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='grid md:grid-cols-2 gap-4'>
                {[
                  { endpoint: 'POST /posts', limit: 20, window: '1 min' },
                  { endpoint: 'GET /posts', limit: 100, window: '1 min' },
                  {
                    endpoint: 'POST /media/upload',
                    limit: 10,
                    window: '1 min',
                  },
                  { endpoint: 'POST /auth/login', limit: 10, window: '15 min' },
                ].map(item => (
                  <div
                    key={item.endpoint}
                    className='flex justify-between items-center p-3 border rounded'
                  >
                    <div>
                      <div className='font-mono text-sm'>{item.endpoint}</div>
                      <div className='text-xs text-muted-foreground'>
                        {item.window}
                      </div>
                    </div>
                    <Badge variant='outline'>{item.limit} req</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Configuration Tab */}
        <TabsContent value='config' className='space-y-6'>
          <h3 className='text-2xl font-semibold'>Configuration API</h3>

          <div className='grid gap-6'>
            <Card>
              <CardHeader>
                <CardTitle>Environnements</CardTitle>
                <CardDescription>
                  Changer l'environnement de l'API (développement uniquement)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='flex gap-2'>
                  {['development', 'staging', 'production'].map(env => (
                    <Button
                      key={env}
                      size='sm'
                      variant='outline'
                      onClick={() => setEnvironment(env as any)}
                      disabled={process.env.NODE_ENV === 'production'}
                    >
                      {env}
                    </Button>
                  ))}
                </div>
                {process.env.NODE_ENV === 'production' && (
                  <Alert className='mt-4'>
                    <AlertTriangle className='h-4 w-4' />
                    <AlertDescription>
                      Changement d'environnement désactivé en production
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Configuration Sécurité</CardTitle>
                <CardDescription>
                  Paramètres de sécurité actuels
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='grid md:grid-cols-2 gap-4 text-sm'>
                  <div>
                    <h4 className='font-semibold mb-2'>Headers de Sécurité</h4>
                    <ul className='space-y-1 text-muted-foreground'>
                      <li>✅ Content-Security-Policy</li>
                      <li>✅ X-Content-Type-Options</li>
                      <li>✅ X-Frame-Options: DENY</li>
                      <li>✅ X-XSS-Protection</li>
                      <li>✅ Strict-Transport-Security</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className='font-semibold mb-2'>
                      Fonctionnalités Actives
                    </h4>
                    <ul className='space-y-1 text-muted-foreground'>
                      <li>✅ JWT avec refresh automatique</li>
                      <li>✅ Rate limiting côté client</li>
                      <li>✅ Retry avec backoff exponentiel</li>
                      <li>✅ Validation XSS</li>
                      <li>✅ Cache intelligent</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Footer Info */}
      <Alert>
        <Shield className='h-4 w-4' />
        <AlertTitle>Intégration Sécurisée Complète</AlertTitle>
        <AlertDescription>
          Cette démonstration implémente toutes les spécifications du
          <strong> FRONTEND-DEVELOPER-GUIDE.md</strong> incluant la sécurité
          JWT, le rate limiting, la validation, la gestion d'erreurs et les
          quotas. Consultez le <strong>SECURE-INTEGRATION-GUIDE.md</strong> pour
          les détails d'implémentation.
        </AlertDescription>
      </Alert>
    </div>
  )
}
