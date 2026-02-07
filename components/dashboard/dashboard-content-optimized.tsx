'use client'

import { useState, useEffect, useMemo, memo } from 'react'
import Link from 'next/link'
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
import { ChartErrorBoundary } from './chart-error-boundary'

// Données statiques mémorisées
const ENGAGEMENT_DATA = [
  { name: 'Sep', value: 30 },
  { name: 'mal', value: 35 },
  { name: 'Oct', value: 45 },
  { name: 'sept', value: 40 },
  { name: 'Avr.', value: 50 },
  { name: 'Mai', value: 55 },
] as const

const PIE_DATA = [
  { name: 'Facebook', value: 40, color: '#3b82f6' },
  { name: 'Twitter', value: 25, color: '#10b981' },
  { name: 'Instagram', value: 25, color: '#6366f1' },
  { name: 'Linkedin', value: 10, color: '#93c5fd' },
] as const

const CATEGORY_DATA = [
  { name: 'News', value: 85, color: '#3b82f6' },
  { name: 'Marketing', value: 60, color: '#10b981' },
  { name: 'Updates', value: 35, color: '#6366f1' },
] as const

const ACTIVITY_DATA = [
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
] as const

// Composant mémorisé pour le graphique d'engagement
const EngagementLineChart = memo(function EngagementLineChart() {
  const engagementData = useMemo(() => [...ENGAGEMENT_DATA], [])

  return (
    <ChartErrorBoundary>
      <Card>
        <CardHeader className='pb-3'>
          <CardTitle className='text-lg font-semibold'>Engagement</CardTitle>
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
    </ChartErrorBoundary>
  )
})

// Composant mémorisé pour le graphique en secteurs
const PieChartComponent = memo(function PieChartComponent() {
  const pieData = useMemo(() => [...PIE_DATA], [])

  return (
    <ChartErrorBoundary>
      <Card>
        <CardHeader className='pb-3'>
          <CardTitle className='text-lg font-semibold'>Répartition</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='h-48'>
            <ResponsiveContainer width='100%' height='100%'>
              <PieChart>
                <Pie
                  data={pieData}
                  cx='50%'
                  cy='50%'
                  outerRadius={60}
                  fill='#8884d8'
                  dataKey='value'
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {pieData.map(
                    (entry: (typeof PIE_DATA)[number], index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    )
                  )}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </ChartErrorBoundary>
  )
})

// Composant mémorisé pour les activités
const ActivityList = memo(function ActivityList() {
  const activityData = useMemo(() => [...ACTIVITY_DATA], [])

  return (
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
  )
})

export default function DashboardContent() {
  const [isLoading, setIsLoading] = useState(false)

  // Éviter les re-renders inutiles
  const dashboardActions = useMemo(
    () => (
      <div className='flex flex-wrap gap-2'>
        <Link
          href='/dashboard/posts/create'
          className='inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors flex-shrink-0'
        >
          <Plus className='w-4 h-4' />
          Nouveau post
        </Link>
        <Link
          href='/dashboard/calendar'
          className='inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-background text-foreground border border-input rounded-md hover:bg-accent hover:text-accent-foreground transition-colors flex-shrink-0'
        >
          <CalendarIcon className='w-4 h-4' />
          Programmer
        </Link>
        <Link
          href='/dashboard/settings'
          className='inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-background text-foreground border border-input rounded-md hover:bg-accent hover:text-accent-foreground transition-colors flex-shrink-0'
        >
          <Settings className='w-4 h-4' />
          Paramètres
        </Link>
      </div>
    ),
    []
  )

  return (
    <div className='flex-1 space-y-4 p-4 pt-6 overflow-auto'>
      {/* Header */}
      <div className='flex items-center justify-between space-y-2'>
        <div>
          <h2 className='text-3xl font-bold tracking-tight'>Dashboard</h2>
          <p className='text-muted-foreground'>
            Aperçu de vos performances et activités
          </p>
        </div>
        {dashboardActions}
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
            <EngagementLineChart />
            <EngagementLineChart />
          </div>

          {/* Activities Section */}
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
            <ActivityList />
            <ActivityList />
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg font-semibold'>
                Actions rapides
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
                <Link
                  href='/dashboard/posts/create'
                  className='h-20 flex flex-col items-center justify-center w-full bg-background text-foreground border border-input rounded-md hover:bg-accent hover:text-accent-foreground transition-colors'
                >
                  <Plus className='w-6 h-6 mb-2' />
                  Créer
                </Link>
                <Link
                  href='/dashboard/calendar'
                  className='h-20 flex flex-col items-center justify-center w-full bg-background text-foreground border border-input rounded-md hover:bg-accent hover:text-accent-foreground transition-colors'
                >
                  <CalendarIcon className='w-6 h-6 mb-2' />
                  Programmer
                </Link>
                <Link
                  href='/dashboard/analytics'
                  className='h-20 flex flex-col items-center justify-center w-full bg-background text-foreground border border-input rounded-md hover:bg-accent hover:text-accent-foreground transition-colors'
                >
                  <TrendingUp className='w-6 h-6 mb-2' />
                  Analyser
                </Link>
                <Link
                  href='/dashboard/settings'
                  className='h-20 flex flex-col items-center justify-center w-full bg-background text-foreground border border-input rounded-md hover:bg-accent hover:text-accent-foreground transition-colors'
                >
                  <Settings className='w-6 h-6 mb-2' />
                  Surveiller
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - 1/3 */}
        <div className='space-y-6'>
          <PieChartComponent />

          {/* Additional metrics */}
          <Card>
            <CardHeader className='pb-3'>
              <CardTitle className='text-lg font-semibold'>Métriques</CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-3'>
                <div className='flex justify-between items-center'>
                  <span className='text-sm text-gray-600'>Vues totales</span>
                  <span className='font-medium'>12,345</span>
                </div>
                <div className='flex justify-between items-center'>
                  <span className='text-sm text-gray-600'>Engagement</span>
                  <span className='font-medium'>8.2%</span>
                </div>
                <div className='flex justify-between items-center'>
                  <span className='text-sm text-gray-600'>
                    Nouveaux followers
                  </span>
                  <span className='font-medium text-green-600'>+234</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
