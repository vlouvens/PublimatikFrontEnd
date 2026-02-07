'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Users,
  Heart,
  MessageCircle,
  Share2,
  TrendingUp,
  TrendingDown,
  Eye,
  UserPlus,
  Clock,
  Calendar,
  Target,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Download,
  RefreshCw,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Area,
  AreaChart,
} from 'recharts'

export default function EngagementPage() {
  // Données pour les graphiques
  const engagementTrend = [
    { date: '2025-01-13', likes: 1240, comments: 89, shares: 45, reach: 15600 },
    {
      date: '2025-01-14',
      likes: 1580,
      comments: 124,
      shares: 67,
      reach: 18900,
    },
    {
      date: '2025-01-15',
      likes: 2100,
      comments: 156,
      shares: 89,
      reach: 24500,
    },
    {
      date: '2025-01-16',
      likes: 1890,
      comments: 134,
      shares: 76,
      reach: 21200,
    },
    {
      date: '2025-01-17',
      likes: 2340,
      comments: 189,
      shares: 112,
      reach: 28900,
    },
    {
      date: '2025-01-18',
      likes: 2890,
      comments: 234,
      shares: 145,
      reach: 32100,
    },
    {
      date: '2025-01-19',
      likes: 3200,
      comments: 267,
      shares: 178,
      reach: 35600,
    },
  ]

  const hourlyEngagement = [
    { hour: '00h', engagement: 2.1 },
    { hour: '03h', engagement: 1.5 },
    { hour: '06h', engagement: 3.2 },
    { hour: '09h', engagement: 8.7 },
    { hour: '12h', engagement: 12.4 },
    { hour: '15h', engagement: 9.8 },
    { hour: '18h', engagement: 15.6 },
    { hour: '21h', engagement: 11.3 },
  ]

  const topEngagingPosts = [
    {
      id: 1,
      title: 'Stratégies marketing qui fonctionnent en 2025',
      platform: 'LinkedIn',
      likes: 3456,
      comments: 234,
      shares: 189,
      reach: 45000,
      engagementRate: 15.8,
      date: '2025-01-18',
      type: 'Article',
    },
    {
      id: 2,
      title: 'Design trends à suivre absolument',
      platform: 'Instagram',
      likes: 5678,
      comments: 345,
      shares: 267,
      reach: 67000,
      engagementRate: 18.3,
      date: '2025-01-17',
      type: 'Carrousel',
    },
    {
      id: 3,
      title: 'Quick tips pour booster sa productivité',
      platform: 'TikTok',
      likes: 8901,
      comments: 567,
      shares: 423,
      reach: 89000,
      engagementRate: 22.1,
      date: '2025-01-16',
      type: 'Vidéo',
    },
  ]

  const engagementMetrics = [
    {
      title: "Taux d'engagement",
      value: '12.8%',
      change: '+3.2%',
      trend: 'up',
      icon: Heart,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
    },
    {
      title: 'Interactions totales',
      value: '45.2K',
      change: '+18.7%',
      trend: 'up',
      icon: MessageCircle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Partages',
      value: '2.1K',
      change: '+25.4%',
      trend: 'up',
      icon: Share2,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Nouveaux abonnés',
      value: '1.8K',
      change: '-5.2%',
      trend: 'down',
      icon: UserPlus,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ]

  const bestPerformingTypes = [
    { type: 'Vidéos courtes', engagement: 18.5, color: '#8884d8' },
    { type: 'Carrousels', engagement: 15.2, color: '#82ca9d' },
    { type: 'Images simples', engagement: 12.8, color: '#ffc658' },
    { type: 'Articles', engagement: 9.4, color: '#ff7c7c' },
    { type: 'Polls/Questions', engagement: 22.1, color: '#8dd1e1' },
  ]

  return (
    <div className='space-y-8'>
      {/* En-tête */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight text-gray-900 flex items-center gap-3'>
            <Heart className='w-8 h-8 text-pink-600' />
            Engagement
          </h1>
          <p className='text-gray-600 mt-2'>
            Mesurez et optimisez l'interaction avec votre audience
          </p>
        </div>
        <div className='flex gap-3'>
          <Button variant='outline' className='gap-2'>
            <RefreshCw className='w-4 h-4' />
            Actualiser
          </Button>
          <Button variant='outline' className='gap-2'>
            <Filter className='w-4 h-4' />
            Filtres
          </Button>
          <Button className='gap-2'>
            <Download className='w-4 h-4' />
            Rapport
          </Button>
        </div>
      </div>

      {/* Sélecteur de période */}
      <div className='flex gap-2'>
        {["Aujourd'hui", '7 jours', '30 jours', '3 mois'].map(period => (
          <Button
            key={period}
            variant={period === '7 jours' ? 'default' : 'outline'}
            size='sm'
          >
            {period}
          </Button>
        ))}
      </div>

      {/* Métriques principales */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
        {engagementMetrics.map(metric => {
          const Icon = metric.icon
          const TrendIcon =
            metric.trend === 'up' ? ArrowUpRight : ArrowDownRight

          return (
            <Card key={metric.title}>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>
                  {metric.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                  <Icon className={`h-4 w-4 ${metric.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>{metric.value}</div>
                <div className='flex items-center text-xs mt-1'>
                  <TrendIcon
                    className={`w-3 h-3 mr-1 ${metric.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}
                  />
                  <span
                    className={
                      metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    }
                  >
                    {metric.change}
                  </span>
                  <span className='text-muted-foreground ml-1'>
                    vs semaine dernière
                  </span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Graphiques d'engagement */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {/* Tendance d'engagement */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <TrendingUp className='w-5 h-5' />
              Tendance d'engagement (7 derniers jours)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={300}>
              <AreaChart data={engagementTrend}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis
                  dataKey='date'
                  tickFormatter={value =>
                    new Date(value).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: '2-digit',
                    })
                  }
                />
                <YAxis />
                <Tooltip
                  labelFormatter={value =>
                    new Date(value).toLocaleDateString('fr-FR')
                  }
                  formatter={(value, name) => [
                    typeof value === 'number' ? value.toLocaleString() : value,
                    name === 'likes'
                      ? 'Likes'
                      : name === 'comments'
                        ? 'Commentaires'
                        : name === 'shares'
                          ? 'Partages'
                          : 'Portée',
                  ]}
                />
                <Area
                  type='monotone'
                  dataKey='likes'
                  stackId='1'
                  stroke='#8884d8'
                  fill='#8884d8'
                  fillOpacity={0.6}
                />
                <Area
                  type='monotone'
                  dataKey='comments'
                  stackId='1'
                  stroke='#82ca9d'
                  fill='#82ca9d'
                  fillOpacity={0.6}
                />
                <Area
                  type='monotone'
                  dataKey='shares'
                  stackId='1'
                  stroke='#ffc658'
                  fill='#ffc658'
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Engagement par heure */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Clock className='w-5 h-5' />
              Engagement par heure
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={300}>
              <BarChart data={hourlyEngagement}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='hour' />
                <YAxis />
                <Tooltip
                  formatter={value => [`${value}%`, "Taux d'engagement"]}
                />
                <Bar
                  dataKey='engagement'
                  fill='#8884d8'
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Types de contenu les plus performants */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Target className='w-5 h-5' />
            Types de contenu les plus performants
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            {bestPerformingTypes.map((type, index) => (
              <div
                key={type.type}
                className='flex items-center justify-between p-4 border rounded-lg'
              >
                <div className='flex items-center gap-4'>
                  <div className='flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-sm font-semibold'>
                    {index + 1}
                  </div>
                  <div>
                    <h3 className='font-medium'>{type.type}</h3>
                    <p className='text-sm text-gray-500'>
                      Taux d'engagement moyen
                    </p>
                  </div>
                </div>
                <div className='text-right'>
                  <div className='text-2xl font-bold text-blue-600'>
                    {type.engagement}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Publications les plus engageantes */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Zap className='w-5 h-5' />
            Publications les plus engageantes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            {topEngagingPosts.map((post, index) => (
              <div
                key={post.id}
                className='flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50'
              >
                <div className='flex items-center gap-4'>
                  <div className='flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-bold'>
                    {index + 1}
                  </div>
                  <div className='flex-1'>
                    <h3 className='font-medium'>{post.title}</h3>
                    <div className='flex items-center gap-4 mt-2 text-sm text-gray-500'>
                      <Badge variant='secondary'>{post.platform}</Badge>
                      <Badge variant='outline'>{post.type}</Badge>
                      <span className='flex items-center gap-1'>
                        <Calendar className='w-3 h-3' />
                        {new Date(post.date).toLocaleDateString()}
                      </span>
                      <span className='flex items-center gap-1'>
                        <Eye className='w-3 h-3' />
                        {post.reach.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className='flex items-center gap-6'>
                  <div className='text-center'>
                    <div className='text-2xl font-bold text-pink-600'>
                      {post.engagementRate}%
                    </div>
                    <div className='text-xs text-gray-500'>Engagement</div>
                  </div>
                  <div className='flex items-center gap-4 text-sm'>
                    <div className='flex items-center gap-1'>
                      <Heart className='w-4 h-4 text-pink-500' />
                      <span>{post.likes.toLocaleString()}</span>
                    </div>
                    <div className='flex items-center gap-1'>
                      <MessageCircle className='w-4 h-4 text-blue-500' />
                      <span>{post.comments}</span>
                    </div>
                    <div className='flex items-center gap-1'>
                      <Share2 className='w-4 h-4 text-green-500' />
                      <span>{post.shares}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
