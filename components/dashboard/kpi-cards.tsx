'use client'

import { Card, CardContent } from '@/components/ui/card'
import {
  FileText,
  Calendar,
  CheckCircle,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface KPICardProps {
  title: string
  value: string | number
  change?: number
  changeType?: 'increase' | 'decrease'
  icon: any
  color: 'blue' | 'green' | 'purple' | 'orange'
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
}

function KPICard({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  color,
}: KPICardProps) {
  const styles = colorStyles[color]

  return (
    <Card
      className={cn(
        'group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-0 shadow-md',
        styles.bg,
        styles.border,
        'bg-white'
      )}
    >
      <CardContent className='p-6'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-4'>
            <div
              className={cn(
                'p-3 rounded-xl group-hover:scale-110 transition-transform duration-300',
                styles.iconBg
              )}
            >
              <Icon className='w-6 h-6 text-white' />
            </div>
            <div>
              <p className='text-sm font-medium text-gray-600 mb-1'>{title}</p>
              <p className='text-3xl font-bold text-gray-900'>{value}</p>
            </div>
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
                <ArrowUpRight className='w-3 h-3' />
              ) : (
                <ArrowDownRight className='w-3 h-3' />
              )}
              {Math.abs(change)}%
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className='mt-4 w-full bg-gray-200 rounded-full h-1'>
          <div
            className={cn(
              'h-1 rounded-full transition-all duration-1000 ease-out',
              styles.iconBg,
              typeof value === 'string' ? 'w-3/4' : 'w-1/2'
            )}
          />
        </div>
      </CardContent>
    </Card>
  )
}

export function KPICards() {
  const kpiData = [
    {
      title: 'Posts totaux',
      value: 236,
      change: 12,
      changeType: 'increase' as const,
      icon: FileText,
      color: 'blue' as const,
    },
    {
      title: 'Posts planifiés',
      value: 12,
      change: 8,
      changeType: 'increase' as const,
      icon: Calendar,
      color: 'orange' as const,
    },
    {
      title: 'Posts publiés',
      value: 184,
      change: 5,
      changeType: 'increase' as const,
      icon: CheckCircle,
      color: 'green' as const,
    },
    {
      title: 'Performance globale',
      value: '62%',
      change: 15,
      changeType: 'increase' as const,
      icon: TrendingUp,
      color: 'purple' as const,
    },
  ]

  return (
    <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6'>
      {kpiData.map((kpi, index) => (
        <KPICard key={index} {...kpi} />
      ))}
    </div>
  )
}
