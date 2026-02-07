'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Target,
  Users,
  Eye,
  Heart,
  Share2,
  MessageSquare,
  Clock,
  Calendar,
  Download,
  Filter,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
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
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from 'recharts'

export default function PerformancePage() {
  // Données pour les graphiques (mémorisées pour éviter les re-rendus infinis)
  const engagementData = React.useMemo(
    () => [
      { name: 'Jan', likes: 4000, comments: 2400, shares: 1200 },
      { name: 'Feb', likes: 3000, comments: 1398, shares: 980 },
      { name: 'Mar', likes: 2000, comments: 9800, shares: 2000 },
      { name: 'Apr', likes: 2780, comments: 3908, shares: 1400 },
      { name: 'May', likes: 1890, comments: 4800, shares: 1600 },
      { name: 'Jun', likes: 2390, comments: 3800, shares: 1900 },
      { name: 'Jul', likes: 3490, comments: 4300, shares: 2100 },
    ],
    []
  )

  const audienceData = React.useMemo(
    () => [
      { name: '18-24', value: 30, color: '#8884d8' },
      { name: '25-34', value: 45, color: '#82ca9d' },
      { name: '35-44', value: 20, color: '#ffc658' },
      { name: '45+', value: 5, color: '#ff7c7c' },
    ],
    []
  )

  const platformData = React.useMemo(
    () => [
      { platform: 'Instagram', posts: 45, engagement: 8.5, reach: 125000 },
      { platform: 'LinkedIn', posts: 28, engagement: 12.3, reach: 89000 },
      { platform: 'Twitter', posts: 67, engagement: 6.2, reach: 156000 },
      { platform: 'TikTok', posts: 23, engagement: 15.7, reach: 234000 },
      { platform: 'Facebook', posts: 34, engagement: 4.8, reach: 78000 },
    ],
    []
  )

  const topPosts = React.useMemo(
    () => [
      {
        id: 1,
        title: 'Guide marketing digital 2025',
        platform: 'LinkedIn',
        likes: 1547,
        comments: 234,
        shares: 89,
        reach: 45000,
        date: '2025-01-15',
      },
      {
        id: 2,
        title: 'Tendances design UI/UX',
        platform: 'Instagram',
        likes: 2341,
        comments: 156,
        shares: 123,
        reach: 67000,
        date: '2025-01-12',
      },
      {
        id: 3,
        title: 'Tips productivité créative',
        platform: 'TikTok',
        likes: 5678,
        comments: 445,
        shares: 234,
        reach: 89000,
        date: '2025-01-10',
      },
    ],
    []
  )

  const kpis = [
    {
      title: 'Portée totale',
      value: '2.4M',
      change: '+12.5%',
      trend: 'up',
      icon: Eye,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Engagement moyen',
      value: '8.7%',
      change: '+2.1%',
      trend: 'up',
      icon: Heart,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
    },
    {
      title: 'Nouveaux followers',
      value: '15.2K',
      change: '-3.2%',
      trend: 'down',
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Publications',
      value: '197',
      change: '+18.3%',
      trend: 'up',
      icon: MessageSquare,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ]

  return (
    <div className='space-y-8'>
      {/* En-tête */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight text-gray-900 flex items-center gap-3'>
            <BarChart3 className='w-8 h-8 text-blue-600' />
            Performance
          </h1>
          <p className='text-gray-600 mt-2'>
            Analysez les performances de vos contenus et optimisez votre
            stratégie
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
            Exporter
          </Button>
        </div>
      </div>

      {/* Sélecteur de période */}
      <div className='flex gap-2'>
        {['7 jours', '30 jours', '3 mois', '6 mois', '1 an'].map(period => (
          <Button
            key={period}
            variant={period === '30 jours' ? 'default' : 'outline'}
            size='sm'
          >
            {period}
          </Button>
        ))}
      </div>

      {/* KPIs principaux */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
        {kpis.map(kpi => {
          const Icon = kpi.icon
          const TrendIcon = kpi.trend === 'up' ? ArrowUpRight : ArrowDownRight

          return (
            <Card key={kpi.title}>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>
                  {kpi.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${kpi.bgColor}`}>
                  <Icon className={`h-4 w-4 ${kpi.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>{kpi.value}</div>
                <div className='flex items-center text-xs mt-1'>
                  <TrendIcon
                    className={`w-3 h-3 mr-1 ${kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}
                  />
                  <span
                    className={
                      kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    }
                  >
                    {kpi.change}
                  </span>
                  <span className='text-muted-foreground ml-1'>
                    vs mois dernier
                  </span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Graphiques principaux */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {/* Évolution de l'engagement */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <TrendingUp className='w-5 h-5' />
              Évolution de l'engagement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={300}>
              <LineChart data={engagementData}>
                <CartesianGrid strokeDasharray='3 3' />
                <XAxis dataKey='name' />
                <YAxis />
                <Tooltip />
                <Line
                  type='monotone'
                  dataKey='likes'
                  stroke='#8884d8'
                  strokeWidth={2}
                />
                <Line
                  type='monotone'
                  dataKey='comments'
                  stroke='#82ca9d'
                  strokeWidth={2}
                />
                <Line
                  type='monotone'
                  dataKey='shares'
                  stroke='#ffc658'
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className='flex justify-center gap-6 mt-4'>
              <div className='flex items-center gap-2'>
                <div className='w-3 h-3 rounded-full bg-[#8884d8]'></div>
                <span className='text-sm'>Likes</span>
              </div>
              <div className='flex items-center gap-2'>
                <div className='w-3 h-3 rounded-full bg-[#82ca9d]'></div>
                <span className='text-sm'>Commentaires</span>
              </div>
              <div className='flex items-center gap-2'>
                <div className='w-3 h-3 rounded-full bg-[#ffc658]'></div>
                <span className='text-sm'>Partages</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Répartition de l'audience */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Users className='w-5 h-5' />
              Répartition de l'audience
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width='100%' height={300}>
              <PieChart>
                <Pie
                  data={audienceData}
                  cx='50%'
                  cy='50%'
                  outerRadius={80}
                  fill='#8884d8'
                  dataKey='value'
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {audienceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Performance par plateforme */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Target className='w-5 h-5' />
            Performance par plateforme
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-6'>
            {platformData.map(platform => (
              <div key={platform.platform} className='space-y-2'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='font-medium'>{platform.platform}</div>
                    <Badge variant='outline'>{platform.posts} posts</Badge>
                  </div>
                  <div className='flex items-center gap-6 text-sm text-gray-600'>
                    <span>Engagement: {platform.engagement}%</span>
                    <span>Portée: {platform.reach.toLocaleString()}</span>
                  </div>
                </div>
                <Progress value={platform.engagement} className='h-2' />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top des publications */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <TrendingUp className='w-5 h-5' />
            Top publications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            {topPosts.map(post => (
              <div
                key={post.id}
                className='flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50'
              >
                <div className='flex-1'>
                  <h3 className='font-medium'>{post.title}</h3>
                  <div className='flex items-center gap-4 mt-2 text-sm text-gray-500'>
                    <Badge variant='secondary'>{post.platform}</Badge>
                    <span className='flex items-center gap-1'>
                      <Clock className='w-3 h-3' />
                      {new Date(post.date).toLocaleDateString()}
                    </span>
                    <span>Portée: {post.reach.toLocaleString()}</span>
                  </div>
                </div>
                <div className='flex items-center gap-6 text-sm'>
                  <div className='flex items-center gap-1'>
                    <Heart className='w-4 h-4 text-pink-500' />
                    <span>{post.likes.toLocaleString()}</span>
                  </div>
                  <div className='flex items-center gap-1'>
                    <MessageSquare className='w-4 h-4 text-blue-500' />
                    <span>{post.comments}</span>
                  </div>
                  <div className='flex items-center gap-1'>
                    <Share2 className='w-4 h-4 text-green-500' />
                    <span>{post.shares}</span>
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
