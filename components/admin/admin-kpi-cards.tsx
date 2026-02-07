'use client'

import { Card, CardContent } from '@/components/ui/card'
import {
  Users,
  UserCheck,
  CreditCard,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Activity,
  FileText,
  Shield,
  AlertTriangle,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface AdminKPICardProps {
  title: string
  value: string | number
  change?: number
  changeType?: 'increase' | 'decrease'
  icon: any
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'indigo'
  subtitle?: string
}

const colorStyles = {
  blue: {
    bg: 'bg-blue-50',
    iconBg: 'bg-blue-600',
    text: 'text-blue-600',
    border: 'border-blue-200',
  },
  green: {
    bg: 'bg-emerald-50',
    iconBg: 'bg-emerald-600',
    text: 'text-emerald-600',
    border: 'border-emerald-200',
  },
  purple: {
    bg: 'bg-purple-50',
    iconBg: 'bg-purple-600',
    text: 'text-purple-600',
    border: 'border-purple-200',
  },
  orange: {
    bg: 'bg-orange-50',
    iconBg: 'bg-orange-600',
    text: 'text-orange-600',
    border: 'border-orange-200',
  },
  red: {
    bg: 'bg-red-50',
    iconBg: 'bg-red-600',
    text: 'text-red-600',
    border: 'border-red-200',
  },
  indigo: {
    bg: 'bg-indigo-50',
    iconBg: 'bg-indigo-600',
    text: 'text-indigo-600',
    border: 'border-indigo-200',
  },
}

function AdminKPICard({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  color,
  subtitle,
}: AdminKPICardProps) {
  const styles = colorStyles[color]

  return (
    <Card
      className={cn(
        'group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-0 shadow-md bg-white'
      )}
    >
      <CardContent className='p-6'>
        <div className='flex items-center justify-between mb-4'>
          <div
            className={cn(
              'p-3 rounded-xl group-hover:scale-110 transition-transform duration-300',
              styles.iconBg
            )}
          >
            <Icon className='w-6 h-6 text-white' />
          </div>

          {change !== undefined && (
            <div
              className={cn(
                'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold',
                changeType === 'increase'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-red-100 text-red-700'
              )}
            >
              {changeType === 'increase' ? (
                <TrendingUp className='w-3 h-3' />
              ) : (
                <TrendingDown className='w-3 h-3' />
              )}
              {Math.abs(change)}%
            </div>
          )}
        </div>

        <div>
          <p className='text-sm font-medium text-gray-600 mb-1'>{title}</p>
          <p className='text-3xl font-bold text-gray-900 mb-1'>{value}</p>
          {subtitle && <p className='text-xs text-gray-500'>{subtitle}</p>}
        </div>

        {/* Progress indicator */}
        <div className='mt-4 w-full bg-gray-200 rounded-full h-1'>
          <div
            className={cn(
              'h-1 rounded-full transition-all duration-1000 ease-out w-3/4',
              styles.iconBg
            )}
          />
        </div>
      </CardContent>
    </Card>
  )
}

export function AdminKPICards() {
  const kpiData = [
    {
      title: 'Total utilisateurs',
      value: '2,847',
      change: 12,
      changeType: 'increase' as const,
      icon: Users,
      color: 'blue' as const,
      subtitle: '+34 cette semaine',
    },
    {
      title: 'Utilisateurs actifs',
      value: '1,432',
      change: 8,
      changeType: 'increase' as const,
      icon: UserCheck,
      color: 'green' as const,
      subtitle: '50.3% du total',
    },
    {
      title: 'Abonnements actifs',
      value: '892',
      change: 15,
      changeType: 'increase' as const,
      icon: CreditCard,
      color: 'purple' as const,
      subtitle: '31.3% conversion',
    },
    {
      title: 'Revenus mensuels',
      value: '€12,450',
      change: 23,
      changeType: 'increase' as const,
      icon: DollarSign,
      color: 'indigo' as const,
      subtitle: 'ARR: €149,400',
    },
    {
      title: 'Posts créés',
      value: '18,249',
      change: 7,
      changeType: 'increase' as const,
      icon: FileText,
      color: 'orange' as const,
      subtitle: "+156 aujourd'hui",
    },
    {
      title: 'Alertes sécurité',
      value: '3',
      change: 2,
      changeType: 'decrease' as const,
      icon: Shield,
      color: 'red' as const,
      subtitle: '1 critique',
    },
  ]

  return (
    <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'>
      {kpiData.map((kpi, index) => (
        <AdminKPICard key={index} {...kpi} />
      ))}
    </div>
  )
}
