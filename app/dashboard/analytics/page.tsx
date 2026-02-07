'use client'

import { useState, useEffect } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  BarChart3,
  TrendingUp,
  Users,
  Eye,
  Heart,
  Share2,
  MessageCircle,
  Calendar,
  Download,
  Filter,
  RefreshCw,
} from 'lucide-react'
import { ErrorBoundary } from '@/components/ui/error-boundary'

interface AnalyticsData {
  overview: {
    totalPosts: number
    totalViews: number
    totalEngagement: number
    avgEngagementRate: number
  }
  platformPerformance: {
    platform: string
    posts: number
    views: number
    engagement: number
    engagementRate: number
  }[]
  topPosts: {
    id: string
    title: string
    platform: string
    views: number
    engagement: number
    engagementRate: number
    publishedAt: string
  }[]
  engagementTrend: {
    date: string
    views: number
    engagement: number
  }[]
  audienceInsights: {
    totalFollowers: number
    growthRate: number
    topDemographics: string[]
    bestPostingTimes: string[]
  }
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('30d')
  const [platform, setPlatform] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [data, setData] = useState<AnalyticsData | null>(null)

  useEffect(() => {
    fetchAnalyticsData()
  }, [timeRange, platform])

  const fetchAnalyticsData = async () => {
    setIsLoading(true)
    try {
      // Simuler un appel API
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Données mockées pour la démonstration
      const mockData: AnalyticsData = {
        overview: {
          totalPosts: 156,
          totalViews: 45230,
          totalEngagement: 3240,
          avgEngagementRate: 7.2,
        },
        platformPerformance: [
          {
            platform: 'Facebook',
            posts: 45,
            views: 18200,
            engagement: 1450,
            engagementRate: 8.0,
          },
          {
            platform: 'Instagram',
            posts: 67,
            views: 19800,
            engagement: 1200,
            engagementRate: 6.1,
          },
          {
            platform: 'LinkedIn',
            posts: 34,
            views: 7200,
            engagement: 590,
            engagementRate: 8.2,
          },
        ],
        topPosts: [
          {
            id: '1',
            title: 'Comment optimiser votre présence en ligne',
            platform: 'LinkedIn',
            views: 1200,
            engagement: 156,
            engagementRate: 13.0,
            publishedAt: '2024-01-15',
          },
          {
            id: '2',
            title: 'Les tendances marketing 2024',
            platform: 'Facebook',
            views: 890,
            engagement: 98,
            engagementRate: 11.0,
            publishedAt: '2024-01-12',
          },
          {
            id: '3',
            title: "Astuces pour booster l'engagement",
            platform: 'Instagram',
            views: 650,
            engagement: 87,
            engagementRate: 13.4,
            publishedAt: '2024-01-10',
          },
        ],
        engagementTrend: [
          { date: '2024-01-01', views: 1200, engagement: 85 },
          { date: '2024-01-02', views: 1350, engagement: 92 },
          { date: '2024-01-03', views: 1100, engagement: 78 },
          { date: '2024-01-04', views: 1600, engagement: 115 },
          { date: '2024-01-05', views: 1400, engagement: 98 },
          { date: '2024-01-06', views: 1800, engagement: 125 },
          { date: '2024-01-07', views: 2000, engagement: 145 },
        ],
        audienceInsights: {
          totalFollowers: 12500,
          growthRate: 12.5,
          topDemographics: ['25-34 ans', 'Professionnels', 'France'],
          bestPostingTimes: ['9h-10h', '12h-13h', '18h-19h'],
        },
      }

      setData(mockData)
    } catch (error) {
      console.error('Erreur lors du chargement des analytics:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className='p-6 space-y-6'>
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold'>Analytics</h1>
            <p className='text-gray-600 mt-1'>
              Analysez vos performances et optimisez votre stratégie
            </p>
          </div>
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
          {[...Array(4)].map((_, i) => (
            <Card key={i} className='animate-pulse'>
              <CardContent className='p-6'>
                <div className='h-4 bg-gray-200 rounded mb-2'></div>
                <div className='h-8 bg-gray-200 rounded'></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className='p-6'>
        <div className='text-center py-12'>
          <BarChart3 className='w-12 h-12 text-gray-400 mx-auto mb-4' />
          <h3 className='text-lg font-semibold text-gray-700 mb-2'>
            Aucune donnée disponible
          </h3>
          <p className='text-gray-500'>
            Commencez à publier du contenu pour voir vos analytics
          </p>
        </div>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className='p-6 space-y-6'>
        {/* En-tête */}
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold'>Analytics</h1>
            <p className='text-gray-600 mt-1'>
              Analysez vos performances et optimisez votre stratégie
            </p>
          </div>
          <div className='flex items-center gap-3'>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className='w-32'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='7d'>7 jours</SelectItem>
                <SelectItem value='30d'>30 jours</SelectItem>
                <SelectItem value='90d'>90 jours</SelectItem>
                <SelectItem value='1y'>1 an</SelectItem>
              </SelectContent>
            </Select>
            <Select value={platform} onValueChange={setPlatform}>
              <SelectTrigger className='w-40'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>Toutes les plateformes</SelectItem>
                <SelectItem value='facebook'>Facebook</SelectItem>
                <SelectItem value='instagram'>Instagram</SelectItem>
                <SelectItem value='linkedin'>LinkedIn</SelectItem>
                <SelectItem value='twitter'>Twitter</SelectItem>
              </SelectContent>
            </Select>
            <Button variant='outline' size='sm' onClick={fetchAnalyticsData}>
              <RefreshCw className='w-4 h-4 mr-2' />
              Actualiser
            </Button>
          </div>
        </div>

        {/* Métriques principales */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Total Posts</CardTitle>
              <BarChart3 className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {data.overview.totalPosts.toLocaleString()}
              </div>
              <p className='text-xs text-muted-foreground'>
                +12% par rapport au mois dernier
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Vues Totales
              </CardTitle>
              <Eye className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {data.overview.totalViews.toLocaleString()}
              </div>
              <p className='text-xs text-muted-foreground'>
                +8% par rapport au mois dernier
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Engagement Total
              </CardTitle>
              <Heart className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {data.overview.totalEngagement.toLocaleString()}
              </div>
              <p className='text-xs text-muted-foreground'>
                +15% par rapport au mois dernier
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Taux d'Engagement
              </CardTitle>
              <TrendingUp className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {data.overview.avgEngagementRate}%
              </div>
              <p className='text-xs text-muted-foreground'>
                +2.1% par rapport au mois dernier
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Performance par plateforme */}
        <Card>
          <CardHeader>
            <CardTitle>Performance par Plateforme</CardTitle>
            <CardDescription>
              Comparaison des performances sur chaque réseau social
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {data.platformPerformance.map(platform => (
                <div
                  key={platform.platform}
                  className='flex items-center justify-between p-4 border rounded-lg'
                >
                  <div className='flex items-center gap-4'>
                    <div className='w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center'>
                      <span className='text-blue-600 font-semibold'>
                        {platform.platform.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h4 className='font-medium'>{platform.platform}</h4>
                      <p className='text-sm text-gray-600'>
                        {platform.posts} posts
                      </p>
                    </div>
                  </div>
                  <div className='flex items-center gap-6'>
                    <div className='text-center'>
                      <p className='text-sm text-gray-600'>Vues</p>
                      <p className='font-semibold'>
                        {platform.views.toLocaleString()}
                      </p>
                    </div>
                    <div className='text-center'>
                      <p className='text-sm text-gray-600'>Engagement</p>
                      <p className='font-semibold'>
                        {platform.engagement.toLocaleString()}
                      </p>
                    </div>
                    <div className='text-center'>
                      <p className='text-sm text-gray-600'>Taux</p>
                      <Badge
                        variant={
                          platform.engagementRate > 7 ? 'default' : 'secondary'
                        }
                      >
                        {platform.engagementRate}%
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Posts les plus performants */}
        <Card>
          <CardHeader>
            <CardTitle>Posts les Plus Performants</CardTitle>
            <CardDescription>
              Vos publications avec le meilleur engagement
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {data.topPosts.map((post, index) => (
                <div
                  key={post.id}
                  className='flex items-center justify-between p-4 border rounded-lg'
                >
                  <div className='flex items-center gap-4'>
                    <div className='w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center'>
                      <span className='text-sm font-medium'>#{index + 1}</span>
                    </div>
                    <div className='flex-1'>
                      <h4 className='font-medium line-clamp-1'>{post.title}</h4>
                      <div className='flex items-center gap-2 mt-1'>
                        <Badge variant='outline' className='text-xs'>
                          {post.platform}
                        </Badge>
                        <span className='text-xs text-gray-500'>
                          {new Date(post.publishedAt).toLocaleDateString(
                            'fr-FR'
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className='flex items-center gap-4'>
                    <div className='text-center'>
                      <p className='text-sm text-gray-600'>Vues</p>
                      <p className='font-semibold'>
                        {post.views.toLocaleString()}
                      </p>
                    </div>
                    <div className='text-center'>
                      <p className='text-sm text-gray-600'>Engagement</p>
                      <p className='font-semibold'>{post.engagement}</p>
                    </div>
                    <div className='text-center'>
                      <p className='text-sm text-gray-600'>Taux</p>
                      <Badge
                        variant={
                          post.engagementRate > 10 ? 'default' : 'secondary'
                        }
                      >
                        {post.engagementRate}%
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Insights audience */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
          <Card>
            <CardHeader>
              <CardTitle>Insights Audience</CardTitle>
              <CardDescription>
                Informations sur votre communauté
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex items-center justify-between'>
                <span className='text-sm font-medium'>Total Followers</span>
                <span className='font-semibold'>
                  {data.audienceInsights.totalFollowers.toLocaleString()}
                </span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-sm font-medium'>Taux de Croissance</span>
                <Badge variant='default' className='text-green-600'>
                  +{data.audienceInsights.growthRate}%
                </Badge>
              </div>
              <div>
                <span className='text-sm font-medium'>
                  Démographie Principale
                </span>
                <div className='flex flex-wrap gap-1 mt-2'>
                  {data.audienceInsights.topDemographics.map(demo => (
                    <Badge key={demo} variant='outline' className='text-xs'>
                      {demo}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Meilleurs Moments de Publication</CardTitle>
              <CardDescription>
                Horaires optimaux pour maximiser l'engagement
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-3'>
                {data.audienceInsights.bestPostingTimes.map((time, index) => (
                  <div
                    key={index}
                    className='flex items-center justify-between p-3 bg-gray-50 rounded-lg'
                  >
                    <div className='flex items-center gap-3'>
                      <Calendar className='w-4 h-4 text-gray-500' />
                      <span className='font-medium'>{time}</span>
                    </div>
                    <Badge variant='outline' className='text-xs'>
                      Optimal
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <Button variant='outline' size='sm'>
              <Download className='w-4 h-4 mr-2' />
              Exporter les données
            </Button>
            <Button variant='outline' size='sm'>
              <Filter className='w-4 h-4 mr-2' />
              Filtres avancés
            </Button>
          </div>
          <div className='text-sm text-gray-500'>
            Dernière mise à jour: {new Date().toLocaleString('fr-FR')}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
