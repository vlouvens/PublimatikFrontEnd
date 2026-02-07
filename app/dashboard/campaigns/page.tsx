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
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Plus,
  Target,
  TrendingUp,
  Users,
  Calendar,
  BarChart3,
  Play,
  Pause,
  Edit,
  Trash2,
  Eye,
  Share2,
  MessageCircle,
  Filter,
  Download,
  RefreshCw,
} from 'lucide-react'
import { ErrorBoundary } from '@/components/ui/error-boundary'

interface Campaign {
  id: string
  name: string
  description: string
  status: 'draft' | 'active' | 'paused' | 'completed' | 'scheduled'
  type: 'awareness' | 'engagement' | 'conversion' | 'retention'
  platforms: string[]
  startDate: string
  endDate: string
  budget: number
  spent: number
  posts: number
  views: number
  engagement: number
  conversionRate: number
  targetAudience: string[]
  abTest?: {
    variantA: { posts: number; engagement: number }
    variantB: { posts: number; engagement: number }
    winner?: 'A' | 'B'
  }
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(
    null
  )
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    setIsLoading(true)
    try {
      // Simuler un appel API
      await new Promise(resolve => setTimeout(resolve, 1000))

      const mockCampaigns: Campaign[] = [
        {
          id: '1',
          name: 'Campagne Q1 2024',
          description: 'Campagne de lancement pour le premier trimestre',
          status: 'active',
          type: 'awareness',
          platforms: ['Facebook', 'Instagram', 'LinkedIn'],
          startDate: '2024-01-01',
          endDate: '2024-03-31',
          budget: 5000,
          spent: 3200,
          posts: 45,
          views: 125000,
          engagement: 8900,
          conversionRate: 3.2,
          targetAudience: ['Professionnels', '25-45 ans', 'France'],
          abTest: {
            variantA: { posts: 20, engagement: 4200 },
            variantB: { posts: 25, engagement: 4700 },
            winner: 'B',
          },
        },
        {
          id: '2',
          name: 'Promotion Été',
          description: "Campagne saisonnière pour les produits d'été",
          status: 'scheduled',
          type: 'conversion',
          platforms: ['Instagram', 'TikTok'],
          startDate: '2024-06-01',
          endDate: '2024-08-31',
          budget: 3000,
          spent: 0,
          posts: 0,
          views: 0,
          engagement: 0,
          conversionRate: 0,
          targetAudience: ['Jeunes adultes', '18-30 ans', 'Europe'],
        },
        {
          id: '3',
          name: 'Fidélisation Clients',
          description: 'Campagne de rétention pour les clients existants',
          status: 'completed',
          type: 'retention',
          platforms: ['Email', 'Facebook'],
          startDate: '2023-12-01',
          endDate: '2023-12-31',
          budget: 2000,
          spent: 2000,
          posts: 30,
          views: 85000,
          engagement: 5200,
          conversionRate: 8.5,
          targetAudience: ['Clients existants', 'Tous âges'],
        },
      ]

      setCampaigns(mockCampaigns)
    } catch (error) {
      console.error('Erreur lors du chargement des campagnes:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'paused':
        return 'bg-yellow-100 text-yellow-800'
      case 'completed':
        return 'bg-gray-100 text-gray-800'
      case 'scheduled':
        return 'bg-blue-100 text-blue-800'
      case 'draft':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'awareness':
        return 'bg-blue-100 text-blue-800'
      case 'engagement':
        return 'bg-purple-100 text-purple-800'
      case 'conversion':
        return 'bg-green-100 text-green-800'
      case 'retention':
        return 'bg-orange-100 text-orange-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'awareness':
        return 'Notoriété'
      case 'engagement':
        return 'Engagement'
      case 'conversion':
        return 'Conversion'
      case 'retention':
        return 'Rétention'
      default:
        return type
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Active'
      case 'paused':
        return 'En pause'
      case 'completed':
        return 'Terminée'
      case 'scheduled':
        return 'Programmée'
      case 'draft':
        return 'Brouillon'
      default:
        return status
    }
  }

  const filteredCampaigns = campaigns.filter(campaign => {
    if (filter === 'all') return true
    return campaign.status === filter
  })

  if (isLoading) {
    return (
      <div className='p-6 space-y-6'>
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold'>Campagnes</h1>
            <p className='text-gray-600 mt-1'>Gérez vos campagnes marketing</p>
          </div>
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {[...Array(6)].map((_, i) => (
            <Card key={i} className='animate-pulse'>
              <CardContent className='p-6'>
                <div className='h-4 bg-gray-200 rounded mb-2'></div>
                <div className='h-8 bg-gray-200 rounded mb-4'></div>
                <div className='space-y-2'>
                  <div className='h-3 bg-gray-200 rounded'></div>
                  <div className='h-3 bg-gray-200 rounded w-2/3'></div>
                </div>
              </CardContent>
            </Card>
          ))}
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
            <h1 className='text-3xl font-bold'>Campagnes</h1>
            <p className='text-gray-600 mt-1'>
              Gérez vos campagnes marketing et suivez leurs performances
            </p>
          </div>
          <div className='flex items-center gap-3'>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className='w-40'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>Toutes les campagnes</SelectItem>
                <SelectItem value='active'>Actives</SelectItem>
                <SelectItem value='scheduled'>Programmées</SelectItem>
                <SelectItem value='completed'>Terminées</SelectItem>
                <SelectItem value='paused'>En pause</SelectItem>
                <SelectItem value='draft'>Brouillons</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className='w-4 h-4 mr-2' />
              Nouvelle campagne
            </Button>
          </div>
        </div>

        {/* Statistiques globales */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Campagnes Actives
              </CardTitle>
              <Target className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {campaigns.filter(c => c.status === 'active').length}
              </div>
              <p className='text-xs text-muted-foreground'>
                Sur {campaigns.length} total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Budget Total
              </CardTitle>
              <TrendingUp className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {campaigns
                  .reduce((sum, c) => sum + c.budget, 0)
                  .toLocaleString()}
                €
              </div>
              <p className='text-xs text-muted-foreground'>
                {campaigns
                  .reduce((sum, c) => sum + c.spent, 0)
                  .toLocaleString()}
                € dépensés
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
                {campaigns
                  .reduce((sum, c) => sum + c.views, 0)
                  .toLocaleString()}
              </div>
              <p className='text-xs text-muted-foreground'>+12% ce mois</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Taux de Conversion
              </CardTitle>
              <BarChart3 className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {(
                  campaigns.reduce((sum, c) => sum + c.conversionRate, 0) /
                  campaigns.length
                ).toFixed(1)}
                %
              </div>
              <p className='text-xs text-muted-foreground'>
                Moyenne toutes campagnes
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Liste des campagnes */}
        <div className='grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6'>
          {filteredCampaigns.map(campaign => (
            <Card
              key={campaign.id}
              className='hover:shadow-lg transition-shadow'
            >
              <CardHeader>
                <div className='flex items-start justify-between'>
                  <div className='flex-1'>
                    <CardTitle className='text-lg'>{campaign.name}</CardTitle>
                    <CardDescription className='mt-1'>
                      {campaign.description}
                    </CardDescription>
                  </div>
                  <div className='flex items-center gap-2'>
                    <Badge className={getStatusColor(campaign.status)}>
                      {getStatusLabel(campaign.status)}
                    </Badge>
                    <Badge
                      variant='outline'
                      className={getTypeColor(campaign.type)}
                    >
                      {getTypeLabel(campaign.type)}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Plateformes */}
                <div>
                  <p className='text-sm font-medium mb-2'>Plateformes</p>
                  <div className='flex flex-wrap gap-1'>
                    {campaign.platforms.map(platform => (
                      <Badge
                        key={platform}
                        variant='secondary'
                        className='text-xs'
                      >
                        {platform}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Dates */}
                <div className='flex items-center gap-4 text-sm'>
                  <div className='flex items-center gap-1'>
                    <Calendar className='w-4 h-4 text-gray-500' />
                    <span>
                      {new Date(campaign.startDate).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <span className='text-gray-400'>→</span>
                  <div className='flex items-center gap-1'>
                    <Calendar className='w-4 h-4 text-gray-500' />
                    <span>
                      {new Date(campaign.endDate).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                </div>

                {/* Métriques */}
                <div className='grid grid-cols-2 gap-4 text-sm'>
                  <div>
                    <p className='text-gray-600'>Posts</p>
                    <p className='font-semibold'>{campaign.posts}</p>
                  </div>
                  <div>
                    <p className='text-gray-600'>Vues</p>
                    <p className='font-semibold'>
                      {campaign.views.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className='text-gray-600'>Engagement</p>
                    <p className='font-semibold'>
                      {campaign.engagement.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className='text-gray-600'>Conversion</p>
                    <p className='font-semibold'>{campaign.conversionRate}%</p>
                  </div>
                </div>

                {/* Budget */}
                <div className='flex items-center justify-between'>
                  <span className='text-sm text-gray-600'>Budget</span>
                  <div className='text-right'>
                    <p className='text-sm font-semibold'>
                      {campaign.spent.toLocaleString()}€ /{' '}
                      {campaign.budget.toLocaleString()}€
                    </p>
                    <div className='w-full bg-gray-200 rounded-full h-1 mt-1'>
                      <div
                        className='bg-blue-600 h-1 rounded-full'
                        style={{
                          width: `${(campaign.spent / campaign.budget) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* A/B Test */}
                {campaign.abTest && (
                  <div className='bg-gray-50 p-3 rounded-lg'>
                    <p className='text-sm font-medium mb-2'>A/B Test</p>
                    <div className='grid grid-cols-2 gap-2 text-xs'>
                      <div>
                        <p className='text-gray-600'>Variant A</p>
                        <p className='font-semibold'>
                          {campaign.abTest.variantA.engagement} engagement
                        </p>
                      </div>
                      <div>
                        <p className='text-gray-600'>Variant B</p>
                        <p className='font-semibold'>
                          {campaign.abTest.variantB.engagement} engagement
                        </p>
                      </div>
                    </div>
                    {campaign.abTest.winner && (
                      <Badge variant='default' className='mt-2 text-xs'>
                        Gagnant: Variant {campaign.abTest.winner}
                      </Badge>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className='flex items-center gap-2 pt-2 border-t'>
                  <Button variant='outline' size='sm' className='flex-1'>
                    <Eye className='w-4 h-4 mr-1' />
                    Voir
                  </Button>
                  <Button variant='outline' size='sm' className='flex-1'>
                    <Edit className='w-4 h-4 mr-1' />
                    Modifier
                  </Button>
                  {campaign.status === 'active' ? (
                    <Button variant='outline' size='sm'>
                      <Pause className='w-4 h-4' />
                    </Button>
                  ) : campaign.status === 'paused' ? (
                    <Button variant='outline' size='sm'>
                      <Play className='w-4 h-4' />
                    </Button>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Actions globales */}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <Button variant='outline' size='sm'>
              <Download className='w-4 h-4 mr-2' />
              Exporter
            </Button>
            <Button variant='outline' size='sm'>
              <Filter className='w-4 h-4 mr-2' />
              Filtres avancés
            </Button>
          </div>
          <div className='text-sm text-gray-500'>
            {filteredCampaigns.length} campagne(s) trouvée(s)
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
