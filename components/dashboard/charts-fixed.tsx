'use client'

import { useMemo, memo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { Calendar, Download, Filter, MoreHorizontal } from 'lucide-react'
import { ChartErrorBoundary } from './chart-error-boundary'

// Données statiques mémorisées
const ENGAGEMENT_DATA = [
  { date: 'Lun', vues: 1200, interactions: 340, partages: 89 },
  { date: 'Mar', vues: 1900, interactions: 456, partages: 112 },
  { date: 'Mer', vues: 1650, interactions: 389, partages: 95 },
  { date: 'Jeu', vues: 2100, interactions: 578, partages: 145 },
  { date: 'Ven', vues: 1780, interactions: 423, partages: 108 },
  { date: 'Sam', vues: 1450, interactions: 298, partages: 78 },
  { date: 'Dim', vues: 1320, interactions: 267, partages: 65 },
] as const

const SOCIAL_NETWORKS_DATA = [
  { name: 'Facebook', value: 45, color: '#4267B2' },
  { name: 'Instagram', value: 30, color: '#E4405F' },
  { name: 'LinkedIn', value: 15, color: '#0077B5' },
  { name: 'Twitter', value: 10, color: '#1DA1F2' },
] as const

const CATEGORIES_DATA = [
  { category: 'Marketing', posts: 45, engagement: 78 },
  { category: 'Tech', posts: 32, engagement: 65 },
  { category: 'Design', posts: 28, engagement: 82 },
  { category: 'Business', posts: 24, engagement: 58 },
  { category: 'Lifestyle', posts: 18, engagement: 71 },
] as const

// Configuration optimisée
const CHART_CONFIG = {
  isAnimationActive: false,
} as const

const TOOLTIP_STYLE = {
  backgroundColor: 'white',
  border: 'none',
  borderRadius: '12px',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
} as const

const AXIS_CONFIG = {
  axisLine: false,
  tickLine: false,
  tick: { fill: '#6b7280', fontSize: 12 },
} as const

const GRID_CONFIG = {
  strokeDasharray: '3 3',
  stroke: '#f0f0f0',
} as const

function ChartHeader({
  title,
  subtitle,
}: {
  title: string
  subtitle?: string
}) {
  return (
    <div className='flex items-center justify-between mb-4'>
      <div>
        <h3 className='text-lg font-semibold text-gray-900'>{title}</h3>
        {subtitle && <p className='text-sm text-gray-600 mt-1'>{subtitle}</p>}
      </div>
      <div className='flex items-center gap-2'>
        <Button variant='outline' size='sm' className='gap-2'>
          <Calendar className='w-4 h-4' />7 jours
        </Button>
        <Button variant='outline' size='sm'>
          <MoreHorizontal className='w-4 h-4' />
        </Button>
      </div>
    </div>
  )
}

export const EngagementChart = memo(function EngagementChart() {
  const engagementData = useMemo(() => [...ENGAGEMENT_DATA], [])

  const chartConfig = useMemo(
    () => ({
      margin: { top: 5, right: 30, left: 20, bottom: 5 },
    }),
    []
  )

  const tooltipStyle = useMemo(() => TOOLTIP_STYLE, [])

  return (
    <ChartErrorBoundary>
      <Card className='col-span-2 shadow-md border-0 bg-white'>
        <CardHeader className='pb-4'>
          <ChartHeader
            title="Évolution de l'engagement"
            subtitle='Vues, interactions et partages sur les 7 derniers jours'
          />
        </CardHeader>
        <CardContent>
          <div className='h-80'>
            <ResponsiveContainer width='100%' height='100%'>
              <LineChart
                data={engagementData}
                margin={chartConfig.margin}
                {...CHART_CONFIG}
              >
                <CartesianGrid {...GRID_CONFIG} />
                <XAxis dataKey='date' {...AXIS_CONFIG} />
                <YAxis {...AXIS_CONFIG} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Line
                  type='monotone'
                  dataKey='vues'
                  stroke='#3b82f6'
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
                  name='Vues'
                  isAnimationActive={false}
                />
                <Line
                  type='monotone'
                  dataKey='interactions'
                  stroke='#10b981'
                  strokeWidth={3}
                  dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2 }}
                  name='Interactions'
                  isAnimationActive={false}
                />
                <Line
                  type='monotone'
                  dataKey='partages'
                  stroke='#f59e0b'
                  strokeWidth={3}
                  dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#f59e0b', strokeWidth: 2 }}
                  name='Partages'
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </ChartErrorBoundary>
  )
})

export const SocialNetworksPieChart = memo(function SocialNetworksPieChart() {
  const socialNetworksData = useMemo(() => [...SOCIAL_NETWORKS_DATA], [])

  const tooltipStyle = useMemo(() => TOOLTIP_STYLE, [])

  const renderLabel = useMemo(
    () =>
      ({ name, percent }: { name?: string; percent?: number }) =>
        `${name || ''} ${((percent || 0) * 100).toFixed(0)}%`,
    []
  )

  return (
    <ChartErrorBoundary>
      <Card className='shadow-md border-0 bg-white'>
        <CardHeader className='pb-4'>
          <ChartHeader
            title='Répartition par réseau'
            subtitle='Distribution des posts par plateforme'
          />
        </CardHeader>
        <CardContent>
          <div className='h-64'>
            <ResponsiveContainer width='100%' height='100%'>
              <PieChart>
                <Pie
                  data={socialNetworksData}
                  cx='50%'
                  cy='50%'
                  labelLine={false}
                  label={renderLabel}
                  outerRadius={80}
                  fill='#8884d8'
                  dataKey='value'
                  strokeWidth={2}
                  stroke='#fff'
                  isAnimationActive={false}
                >
                  {socialNetworksData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </ChartErrorBoundary>
  )
})

export const CategoriesBarChart = memo(function CategoriesBarChart() {
  const categoriesData = useMemo(() => [...CATEGORIES_DATA], [])

  const chartConfig = useMemo(
    () => ({
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
    }),
    []
  )

  const tooltipStyle = useMemo(() => TOOLTIP_STYLE, [])

  return (
    <ChartErrorBoundary>
      <Card className='col-span-2 shadow-md border-0 bg-white'>
        <CardHeader className='pb-4'>
          <ChartHeader
            title='Performance par catégorie'
            subtitle="Nombre de posts et taux d'engagement par catégorie"
          />
        </CardHeader>
        <CardContent>
          <div className='h-64'>
            <ResponsiveContainer width='100%' height='100%'>
              <BarChart
                data={categoriesData}
                margin={chartConfig.margin}
                {...CHART_CONFIG}
              >
                <CartesianGrid {...GRID_CONFIG} />
                <XAxis dataKey='category' {...AXIS_CONFIG} />
                <YAxis {...AXIS_CONFIG} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Bar
                  dataKey='posts'
                  fill='#3b82f6'
                  radius={[4, 4, 0, 0]}
                  name='Nombre de posts'
                  isAnimationActive={false}
                />
                <Bar
                  dataKey='engagement'
                  fill='#10b981'
                  radius={[4, 4, 0, 0]}
                  name='Engagement (%)'
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </ChartErrorBoundary>
  )
})
