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
    title: 'Post en retard de publiance',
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

      {/* Main Content */}
      <div className='grid grid-cols-1 xl:grid-cols-3 gap-6'>
        {/* Left Column - 2/3 */}
        <div className='xl:col-span-2 space-y-6'>
          {/* Two Engagement Charts Side by Side */}
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
            <Card>
              <CardHeader className='pb-3'>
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
                        dot={{ fill: '#3b82f6', strokeWidth: 2, r: 3 }}
                        activeDot={{ r: 5, fill: '#3b82f6' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className='pb-3'>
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
                        dot={{ fill: '#3b82f6', strokeWidth: 2, r: 3 }}
                        activeDot={{ r: 5, fill: '#3b82f6' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Activities Section */}
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
            {/* First Activity Card */}
            <Card>
              <CardHeader className='pb-3'>
                <CardTitle className='text-lg font-semibold'>
                  Activité récente
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='space-y-3'>
                  {activityData.map((item, index) => (
                    <div
                      key={index}
                      className='flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors'
                    >
                      <div className='w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center'>
                        <span className='text-sm'>{item.icon}</span>
                      </div>
                      <div className='flex-1'>
                        <p className='font-medium text-gray-900 text-sm'>
                          {item.title}
                        </p>
                        <p className='text-xs text-gray-500'>{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Publications par catégorie */}
            <Card>
              <CardHeader className='pb-3'>
                <CardTitle className='text-lg font-semibold'>
                  Publications par catégorie
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  {categoryData.map((category, index) => (
                    <div key={index} className='space-y-2'>
                      <div className='flex items-center justify-between text-sm'>
                        <div className='flex items-center gap-2'>
                          <div
                            className='w-3 h-3 rounded-full'
                            style={{ backgroundColor: category.color }}
                          />
                          <span className='text-gray-700'>{category.name}</span>
                        </div>
                      </div>
                      <div className='w-full bg-gray-200 rounded-full h-2'>
                        <div
                          className='h-2 rounded-full transition-all duration-1000 ease-out'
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
          </div>

          {/* Second Activity Section */}
          <Card>
            <CardHeader className='pb-3'>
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
              <div className='space-y-3'>
                {secondActivityData.map((item, index) => (
                  <div
                    key={index}
                    className='flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors'
                  >
                    <div className='w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center'>
                      <span className='text-sm'>{item.icon}</span>
                    </div>
                    <div className='flex-1'>
                      <p className='font-medium text-gray-900 text-sm'>
                        {item.title}
                      </p>
                      <p className='text-xs text-gray-500'>{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Taux de croisée */}
          <Card>
            <CardHeader className='pb-3'>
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
                <div className='flex items-center gap-3'>
                  <span className='text-blue-600 text-lg'>↗️</span>
                  <div className='flex-1'>
                    <span className='text-sm text-gray-700'>
                      Organiser un rarrire...
                    </span>
                    <div className='text-xs text-gray-500'>Publié</div>
                  </div>
                </div>
                <div className='flex items-center gap-3'>
                  <span className='text-blue-600 text-lg'>↗️</span>
                  <div className='flex-1'>
                    <span className='text-sm text-gray-700'>
                      Questions fréquentes
                    </span>
                    <div className='text-xs text-gray-500'>Publiées</div>
                  </div>
                </div>
                <div className='flex items-center gap-3'>
                  <span className='text-blue-600 text-lg'>-</span>
                  <div className='flex-1'>
                    <span className='text-sm text-gray-700'>
                      À la prochaine étape de
                    </span>
                    <div className='text-xs text-gray-500'>5</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - 1/3 */}
        <div className='space-y-6'>
          {/* Répartitions des posts */}
          <Card>
            <CardHeader className='pb-3'>
              <CardTitle className='text-lg font-semibold'>
                Répartitions des posts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='h-64 relative flex items-center justify-center'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx='50%'
                      cy='50%'
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey='value'
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className='absolute right-2 top-1/2 transform -translate-y-1/2 space-y-2'>
                  {pieData.map((entry, index) => (
                    <div
                      key={index}
                      className='flex items-center gap-2 text-sm'
                    >
                      <div
                        className='w-3 h-3 rounded-full'
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className='text-gray-700 text-xs'>
                        {entry.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Calendrier de contenu */}
          <Card>
            <CardHeader className='pb-3'>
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
                  {/* Days grid - starting correctly for April */}
                  {[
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
                    '29',
                    '30',
                  ].map((day, index) => (
                    <div
                      key={index}
                      className={`h-6 w-6 flex items-center justify-center rounded text-xs cursor-pointer hover:bg-gray-100 ${
                        day === '20'
                          ? 'bg-blue-600 text-white font-medium'
                          : day
                            ? 'text-gray-700'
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

          {/* Acvintrité */}
          <Card>
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <CardTitle className='text-lg font-semibold'>
                  Acvintrité
                </CardTitle>
                <div className='flex items-center gap-2 text-sm'>
                  <span className='text-emerald-600'>🟢🔗</span>
                  <span className='text-emerald-600 font-medium'>45%</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className='text-center'>
                <div className='text-3xl font-bold text-gray-900 mb-3'>
                  34,7%
                </div>
                <div className='h-8 bg-gray-100 rounded-lg relative overflow-hidden'>
                  <div
                    className='h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-lg transition-all duration-1000 ease-out'
                    style={{ width: '34.7%' }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Insights */}
          <Card>
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <CardTitle className='text-lg font-semibold'>
                  Insights
                </CardTitle>
                <Button
                  variant='ghost'
                  size='sm'
                  className='text-blue-600 text-sm'
                >
                  Ins →
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                <div>
                  <h4 className='font-medium text-gray-900 text-sm'>
                    Taux de croissance
                  </h4>
                  <p className='text-xs text-gray-500'>Pv mois prév mois</p>
                  <p className='text-emerald-600 font-semibold text-sm'>
                    + 55%
                  </p>
                </div>
                <div>
                  <h4 className='font-medium text-gray-900 text-sm'>
                    Meilleurs posts
                  </h4>
                  <p className='text-sm text-blue-600 cursor-pointer hover:underline'>
                    Lancement de notre... →
                  </p>
                </div>
                <div>
                  <h4 className='font-medium text-gray-900 text-sm'>
                    Guide pour débutants
                  </h4>
                  <p className='text-sm text-blue-600 cursor-pointer hover:underline'>
                    →
                  </p>
                </div>
                <div>
                  <h4 className='font-medium text-gray-900 text-sm'>
                    Offre spéciale limitée
                  </h4>
                  <p className='text-sm text-blue-600 cursor-pointer hover:underline'>
                    →
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
