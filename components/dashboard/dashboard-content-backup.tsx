'use client'

import { useState, useEffect } from 'react'
import { StatsCards } from './stats-cards'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Plus,
  Settings,
  TrendingUp,
  Calendar as CalendarIcon,
  Activity,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts'

// Données mockées pour les graphiques
const engagementData = [
  { name: 'Sep', value: 30 },
  { name: 'mal', value: 35 },
  { name: 'to1', value: 45 },
  { name: 'sept', value: 40 },
  { name: 'Avr.', value: 50 },
  { name: 'Mai', value: 55 },
]

const pieData = [
  { name: 'Facebook', value: 40, color: '#3b82f6' },
  { name: 'Twitter', value: 25, color: '#10b981' },
  { name: 'Instagram', value: 25, color: '#6366f1' },
  { name: 'Linkedin', value: 10, color: '#93c5fd' },
]

const categoryData = [
  { name: 'News', value: 85, color: '#3b82f6' },
  { name: 'Marketing', value: 60, color: '#10b981' },
  { name: 'Updates', value: 35, color: '#6366f1' },
]

const activityData = [
  {
    type: 'retard',
    title: 'Post en retard de publication',
    time: 'À publier',
    icon: '⚠️',
  },
  {
    type: 'update',
    title: 'Nouvelle mise à jour disponible',
    time: 'Publié le 21 avr.',
    icon: '↗️',
  },
  {
    type: 'product',
    title: 'Nouveaux produits en ligne',
    time: 'Publié le 21 avr.',
    icon: '↗️',
  },
]

const secondActivityData = [
  {
    type: 'retard',
    title: 'Post en retard de publication',
    time: 'Publié',
    icon: '📅',
  },
  {
    type: 'faq',
    title: 'Questions fréquentes de nos clients',
    time: 'Publiées',
    icon: '📝',
  },
]

export function DashboardContent() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <div className='p-6 space-y-6 bg-gray-50 min-h-screen'>
      {/* Header */}
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900 flex items-center gap-2'>
            Bienvenue, Super Administrateur ! 👋
          </h1>
        </div>
        <div className='flex items-center gap-3'>
          <Button className='bg-emerald-600 hover:bg-emerald-700 text-white'>
            <Plus className='h-4 w-4 mr-2' />
            Créer un post
          </Button>
          <Button variant='outline' className='text-blue-600 border-blue-200'>
            <Settings className='h-4 w-4 mr-2' />
            Suggestions IA
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className='mb-6'>
        <StatsCards />
      </div>

      {/* Main Content - Two Column Layout */}
      <div className='grid grid-cols-1 xl:grid-cols-3 gap-6'>
        {/* Left Column - Takes 2/3 of space */}
        <div className='xl:col-span-2 space-y-6'>
          {/* Two Engagement Charts Side by Side */}
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
            {/* First Engagement Chart */}
            <Card>
              <CardHeader>
                <CardTitle className='text-lg font-semibold'>
                  Engagement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='h-48'>
                  <ResponsiveContainer width='100%' height='100%'>
                    <LineChart data={engagementData}>
                      <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                      <XAxis
                        dataKey='name'
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: '#666' }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: '#666' }}
                      />
                      <Line
                        type='monotone'
                        dataKey='value'
                        stroke='#3b82f6'
                        strokeWidth={2}
                        dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, fill: '#3b82f6' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Second Engagement Chart */}
            <Card>
              <CardHeader>
                <CardTitle className='text-lg font-semibold'>
                  Engagement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='h-48'>
                  <ResponsiveContainer width='100%' height='100%'>
                    <LineChart data={engagementData}>
                      <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                      <XAxis
                        dataKey='name'
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: '#666' }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: '#666' }}
                      />
                      <Line
                        type='monotone'
                        dataKey='value'
                        stroke='#3b82f6'
                        strokeWidth={2}
                        dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, fill: '#3b82f6' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Posts Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg font-semibold'>
                Répartitions des posts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='h-64 flex items-center justify-center'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx='50%'
                      cy='50%'
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey='value'
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className='absolute flex flex-col gap-2 ml-8'>
                  {pieData.map((entry, index) => (
                    <div
                      key={index}
                      className='flex items-center gap-2 text-sm'
                    >
                      <div
                        className='w-3 h-3 rounded-full'
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className='text-gray-700'>{entry.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg font-semibold'>
                Activité récente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                {activityData.map((item, index) => (
                  <div
                    key={index}
                    className='flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors'
                  >
                    <div className='w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center'>
                      <span className='text-sm'>{item.icon}</span>
                    </div>
                    <div className='flex-1'>
                      <p className='font-medium text-gray-900'>{item.title}</p>
                      <p className='text-sm text-gray-500'>{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Second Activity Section */}
          <Card>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <CardTitle className='text-lg font-semibold'>
                  Activité récente
                </CardTitle>
                <Button variant='ghost' size='sm'>
                  <span className='text-gray-400'>📋</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                {secondActivityData.map((item, index) => (
                  <div
                    key={index}
                    className='flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors'
                  >
                    <div className='w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center'>
                      <span className='text-sm'>{item.icon}</span>
                    </div>
                    <div className='flex-1'>
                      <p className='font-medium text-gray-900'>{item.title}</p>
                      <p className='text-sm text-gray-500'>{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - 1/3 width */}
        <div className='space-y-4'>
          {/* Le reste des composants de la colonne droite reste inchangé */}
          {/* Engagement Chart */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg font-semibold'>
                Engagement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='h-64'>
                <ResponsiveContainer width='100%' height='100%'>
                  <LineChart data={engagementData}>
                    <CartesianGrid strokeDasharray='3 3' />
                    <XAxis dataKey='name' />
                    <YAxis />
                    <Line
                      type='monotone'
                      dataKey='value'
                      stroke='#3b82f6'
                      strokeWidth={3}
                      dot={{ fill: '#3b82f6' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Posts Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg font-semibold'>
                Répartitions des posts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='h-64 flex items-center justify-center'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx='50%'
                      cy='50%'
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey='value'
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className='absolute flex flex-col gap-2 ml-8'>
                  {pieData.map((entry, index) => (
                    <div
                      key={index}
                      className='flex items-center gap-2 text-sm'
                    >
                      <div
                        className='w-3 h-3 rounded-full'
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className='text-gray-700'>{entry.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg font-semibold'>
                Activité récente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                {activityData.map((item, index) => (
                  <div
                    key={index}
                    className='flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors'
                  >
                    <div className='w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center'>
                      <span className='text-sm'>{item.icon}</span>
                    </div>
                    <div className='flex-1'>
                      <p className='font-medium text-gray-900'>{item.title}</p>
                      <p className='text-sm text-gray-500'>{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Second Activity Section */}
          <Card>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <CardTitle className='text-lg font-semibold'>
                  Activité récente
                </CardTitle>
                <Button variant='ghost' size='sm'>
                  <span className='text-gray-400'>📋</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                {secondActivityData.map((item, index) => (
                  <div
                    key={index}
                    className='flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors'
                  >
                    <div className='w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center'>
                      <span className='text-sm'>{item.icon}</span>
                    </div>
                    <div className='flex-1'>
                      <p className='font-medium text-gray-900'>{item.title}</p>
                      <p className='text-sm text-gray-500'>{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - 1/3 width */}
        <div className='space-y-6'>
          {/* Activity Card */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg font-semibold'>
                Acvintrité
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='text-center'>
                <div className='text-3xl font-bold text-gray-900 mb-2'>
                  34,7%
                </div>
                <div className='flex items-center justify-center gap-2 text-sm text-emerald-600'>
                  <TrendingUp className='h-4 w-4' />
                  <span>45%</span>
                </div>
                <div className='mt-4 h-16 flex items-end justify-center'>
                  <div className='w-full h-8 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-lg relative overflow-hidden'>
                    <div className='absolute inset-0 bg-gradient-to-r from-emerald-300 to-emerald-500 animate-pulse'></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Calendar */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg font-semibold flex items-center gap-2'>
                <CalendarIcon className='h-5 w-5' />
                Calendrier de contenu
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-3'>
                <div className='text-sm font-medium text-gray-900 mb-3'>
                  AVRIL
                </div>
                <div className='grid grid-cols-7 gap-1 text-xs'>
                  {[
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '1',
                    '2',
                    '3',
                    '4',
                    '5',
                    '6',
                    '7',
                    '8',
                    '9',
                    '10',
                    '11',
                    '12',
                    '13',
                    '14',
                    '15',
                    '16',
                    '17',
                    '18',
                    '19',
                    '20',
                    '21',
                    '22',
                    '23',
                    '24',
                    '25',
                    '26',
                    '27',
                    '28',
                  ].map((day, index) => (
                    <div
                      key={index}
                      className={`h-6 w-6 flex items-center justify-center rounded text-xs ${
                        day === '20'
                          ? 'bg-blue-600 text-white font-medium'
                          : day
                            ? 'text-gray-700 hover:bg-gray-100'
                            : ''
                      }`}
                    >
                      {day}
                    </div>
                  ))}
                </div>
                <Button
                  variant='link'
                  className='text-blue-600 text-sm p-0 h-auto'
                >
                  Vue complète du calendrier
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Publications par catégorie */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg font-semibold'>
                Publications par catégorie
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                {categoryData.map((category, index) => (
                  <div key={index} className='space-y-2'>
                    <div className='flex items-center justify-between text-sm'>
                      <span className='text-gray-700'>{category.name}</span>
                    </div>
                    <div className='w-full bg-gray-200 rounded-full h-2'>
                      <div
                        className='h-2 rounded-full'
                        style={{
                          width: `${category.value}%`,
                          backgroundColor: category.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Taux de croissance */}
          <Card>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <CardTitle className='text-lg font-semibold'>
                  Taux de croisée.
                </CardTitle>
                <Button variant='ghost' size='sm'>
                  <span className='text-gray-400'>→</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-3'>
                <div className='flex items-center gap-2'>
                  <span className='text-blue-600'>↗️</span>
                  <span className='text-sm text-gray-700'>
                    Organiser un rarrire...
                  </span>
                  <span className='text-xs text-gray-500 ml-auto'>Publié</span>
                </div>
                <div className='flex items-center gap-2'>
                  <span className='text-blue-600'>↗️</span>
                  <span className='text-sm text-gray-700'>
                    Questions fréquentes
                  </span>
                  <span className='text-xs text-gray-500 ml-auto'>
                    Publiées
                  </span>
                </div>
                <div className='flex items-center gap-2'>
                  <span className='text-blue-600'>-</span>
                  <span className='text-sm text-gray-700'>
                    À la prochaine étape de
                  </span>
                  <span className='text-xs text-gray-500 ml-auto'>5</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Insights */}
          <Card>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <CardTitle className='text-lg font-semibold'>
                  Insights
                </CardTitle>
                <Button variant='ghost' size='sm' className='text-blue-600'>
                  Ins →
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                <div>
                  <h4 className='font-medium text-gray-900'>
                    Taux de croissance
                  </h4>
                  <p className='text-sm text-gray-500'>Pv mois prév mois</p>
                  <p className='text-emerald-600 font-medium'>+ 55%</p>
                </div>
                <div>
                  <h4 className='font-medium text-gray-900'>Meilleurs posts</h4>
                  <p className='text-sm text-blue-600'>
                    Lancement de notre... →
                  </p>
                </div>
                <div>
                  <h4 className='font-medium text-gray-900'>
                    Guide pour débutants
                  </h4>
                  <p className='text-sm text-blue-600'>→</p>
                </div>
                <div>
                  <h4 className='font-medium text-gray-900'>
                    Offre spéciale limitée
                  </h4>
                  <p className='text-sm text-blue-600'>→</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
