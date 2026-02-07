'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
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
import {
  Calendar,
  Download,
  Filter,
  MoreHorizontal,
  TrendingUp,
} from 'lucide-react'

// Données de croissance des utilisateurs
const userGrowthData = [
  { date: 'Jan', nouveaux: 45, actifs: 320, total: 1240 },
  { date: 'Fév', nouveaux: 67, actifs: 387, total: 1307 },
  { date: 'Mar', nouveaux: 89, actifs: 445, total: 1396 },
  { date: 'Avr', nouveaux: 124, actifs: 523, total: 1520 },
  { date: 'Mai', nouveaux: 156, actifs: 634, total: 1676 },
  { date: 'Jun', nouveaux: 189, actifs: 756, total: 1865 },
  { date: 'Jul', nouveaux: 234, actifs: 892, total: 2099 },
]

// Données de revenus
const revenueData = [
  { date: 'Jan', revenus: 8450, abonnements: 234, mrr: 8450 },
  { date: 'Fév', revenus: 9230, abonnements: 267, mrr: 9230 },
  { date: 'Mar', revenus: 10150, abonnements: 312, mrr: 10150 },
  { date: 'Avr', revenus: 11200, abonnements: 389, mrr: 11200 },
  { date: 'Mai', revenus: 12100, abonnements: 456, mrr: 12100 },
  { date: 'Jun', revenus: 13450, abonnements: 523, mrr: 13450 },
  { date: 'Jul', revenus: 14850, abonnements: 598, mrr: 14850 },
]

// Distribution des plans
const plansData = [
  { name: 'Gratuit', value: 1245, color: '#94a3b8', percentage: 43.7 },
  { name: 'Starter', value: 867, color: '#3b82f6', percentage: 30.4 },
  { name: 'Pro', value: 445, color: '#10b981', percentage: 15.6 },
  { name: 'Enterprise', value: 290, color: '#8b5cf6', percentage: 10.2 },
]

// Activité des utilisateurs par heure
const activityData = [
  { heure: '00h', activite: 12 },
  { heure: '02h', activite: 8 },
  { heure: '04h', activite: 5 },
  { heure: '06h', activite: 15 },
  { heure: '08h', activite: 45 },
  { heure: '10h', activite: 78 },
  { heure: '12h', activite: 65 },
  { heure: '14h', activite: 89 },
  { heure: '16h', activite: 92 },
  { heure: '18h', activite: 67 },
  { heure: '20h', activite: 45 },
  { heure: '22h', activite: 28 },
]

function AdminChartHeader({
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
          <Calendar className='w-4 h-4' />
          30 jours
        </Button>
        <Button variant='outline' size='sm'>
          <Download className='w-4 h-4' />
        </Button>
      </div>
    </div>
  )
}

export function UserGrowthChart() {
  return (
    <Card className='col-span-2 shadow-md border-0 bg-white'>
      <CardHeader className='pb-4'>
        <AdminChartHeader
          title='Croissance des utilisateurs'
          subtitle="Évolution du nombre d'utilisateurs sur les 7 derniers mois"
        />
      </CardHeader>
      <CardContent>
        <div className='h-80'>
          <ResponsiveContainer width='100%' height='100%'>
            <AreaChart
              data={userGrowthData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <defs>
                <linearGradient id='colorNouveaux' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='5%' stopColor='#3b82f6' stopOpacity={0.3} />
                  <stop offset='95%' stopColor='#3b82f6' stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id='colorActifs' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='5%' stopColor='#10b981' stopOpacity={0.3} />
                  <stop offset='95%' stopColor='#10b981' stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
              <XAxis
                dataKey='date'
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6b7280', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6b7280', fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
              />
              <Legend />
              <Area
                type='monotone'
                dataKey='nouveaux'
                stroke='#3b82f6'
                strokeWidth={3}
                fill='url(#colorNouveaux)'
                name='Nouveaux utilisateurs'
              />
              <Area
                type='monotone'
                dataKey='actifs'
                stroke='#10b981'
                strokeWidth={3}
                fill='url(#colorActifs)'
                name='Utilisateurs actifs'
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export function RevenueChart() {
  return (
    <Card className='shadow-md border-0 bg-white'>
      <CardHeader className='pb-4'>
        <AdminChartHeader
          title='Revenus mensuels'
          subtitle='MRR et nouveaux abonnements'
        />
      </CardHeader>
      <CardContent>
        <div className='h-64'>
          <ResponsiveContainer width='100%' height='100%'>
            <LineChart
              data={revenueData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
              <XAxis
                dataKey='date'
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6b7280', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6b7280', fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
                formatter={(value, name) => [
                  name === 'revenus' ? `€${value}` : value,
                  name === 'revenus' ? 'Revenus' : 'Abonnements',
                ]}
              />
              <Legend />
              <Line
                type='monotone'
                dataKey='revenus'
                stroke='#8b5cf6'
                strokeWidth={3}
                dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#8b5cf6', strokeWidth: 2 }}
                name='Revenus (€)'
              />
              <Line
                type='monotone'
                dataKey='abonnements'
                stroke='#f59e0b'
                strokeWidth={3}
                dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#f59e0b', strokeWidth: 2 }}
                name='Abonnements'
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export function PlansDistributionChart() {
  return (
    <Card className='shadow-md border-0 bg-white'>
      <CardHeader className='pb-4'>
        <AdminChartHeader
          title='Distribution des plans'
          subtitle='Répartition des utilisateurs par plan'
        />
      </CardHeader>
      <CardContent>
        <div className='h-64'>
          <ResponsiveContainer width='100%' height='100%'>
            <PieChart>
              <Pie
                data={plansData}
                cx='50%'
                cy='50%'
                labelLine={false}
                label={({ name, percentage }: any) => `${name} ${percentage}%`}
                outerRadius={80}
                fill='#8884d8'
                dataKey='value'
                strokeWidth={2}
                stroke='#fff'
              >
                {plansData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export function ActivityHeatmap() {
  return (
    <Card className='col-span-2 shadow-md border-0 bg-white'>
      <CardHeader className='pb-4'>
        <AdminChartHeader
          title='Activité des utilisateurs'
          subtitle="Nombre d'utilisateurs actifs par heure"
        />
      </CardHeader>
      <CardContent>
        <div className='h-64'>
          <ResponsiveContainer width='100%' height='100%'>
            <BarChart
              data={activityData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
              <XAxis
                dataKey='heure'
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6b7280', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6b7280', fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
              />
              <Bar
                dataKey='activite'
                fill='#06b6d4'
                radius={[4, 4, 0, 0]}
                name='Utilisateurs actifs'
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export function AdminCharts() {
  return (
    <>
      <UserGrowthChart />
      <RevenueChart />
      <PlansDistributionChart />
      <ActivityHeatmap />
    </>
  )
}
