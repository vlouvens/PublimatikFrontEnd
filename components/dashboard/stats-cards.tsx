'use client'

import { useDashboardLanguage } from '@/hooks/useDashboardLanguage'
import { Card, CardContent } from '@/components/ui/card'
import {
  FileText,
  Calendar,
  CheckCircle,
  Clock,
  TrendingUp,
  Activity,
} from 'lucide-react'

interface DashboardStats {
  totalPosts: number
  scheduledPosts: number
  publishedPosts: number
  draftPosts: number
}

interface StatsCardsProps {
  stats?: DashboardStats
  isLoading?: boolean
}

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  const { t } = useDashboardLanguage()

  // Valeurs par défaut si stats n'est pas encore chargé
  const defaultStats = {
    totalPosts: 0,
    scheduledPosts: 0,
    publishedPosts: 0,
    draftPosts: 0,
  }

  const currentStats = stats || defaultStats

  const statItems = [
    {
      title: 'Posts totaux',
      value: '236',
      icon: FileText,
      bgColor: 'bg-blue-100',
      color: 'text-blue-600',
      borderColor: 'border-blue-200',
      gradient: 'from-blue-400 to-blue-600',
    },
    {
      title: 'Posts planifiés',
      value: '12',
      icon: Calendar,
      bgColor: 'bg-orange-100',
      color: 'text-orange-600',
      borderColor: 'border-orange-200',
      gradient: 'from-orange-400 to-orange-600',
    },
    {
      title: 'Posts publiés',
      value: '184',
      icon: CheckCircle,
      bgColor: 'bg-green-100',
      color: 'text-green-600',
      borderColor: 'border-green-200',
      gradient: 'from-green-400 to-green-600',
    },
    {
      title: 'Performance globale',
      value: '62%',
      icon: TrendingUp,
      bgColor: 'bg-purple-100',
      color: 'text-purple-600',
      borderColor: 'border-purple-200',
      gradient: 'from-purple-400 to-purple-600',
    },
    {
      title: '🟢🔗 4%',
      value: '',
      icon: Activity,
      bgColor: 'bg-emerald-100',
      color: 'text-emerald-600',
      borderColor: 'border-emerald-200',
      gradient: 'from-emerald-400 to-emerald-600',
    },
  ]

  if (isLoading) {
    return (
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6'>
        {[...Array(4)].map((_, i) => (
          <Card key={i} className='border-0 shadow-md'>
            <CardContent className='p-6'>
              <div className='animate-pulse'>
                <div className='flex items-center'>
                  <div className='h-12 w-12 bg-gradient-to-br from-gray-200 to-gray-300 rounded-xl'></div>
                  <div className='ml-4 flex-1'>
                    <div className='h-4 bg-gray-200 rounded-full w-24 mb-2'></div>
                    <div className='h-7 bg-gray-300 rounded-full w-16'></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6'>
      {statItems.map((item, index) => {
        const Icon = item.icon
        return (
          <Card
            key={index}
            className={`group hover:shadow-lg transition-all duration-300 border-0 shadow-md hover:-translate-y-1 ${item.borderColor} bg-white`}
          >
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center space-x-4'>
                  <div
                    className={`p-3 rounded-xl ${item.bgColor} group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon className={`h-6 w-6 ${item.color}`} />
                  </div>
                  <div>
                    <p className='text-sm font-medium text-gray-600 mb-1'>
                      {item.title}
                    </p>
                    <p className='text-3xl font-bold text-gray-900'>
                      {item.value}
                    </p>
                  </div>
                </div>
                <div className='hidden group-hover:flex items-center text-green-600'>
                  <TrendingUp className='h-4 w-4' />
                </div>
              </div>

              {/* Progress bar effect */}
              <div className='mt-4 w-full bg-gray-200 rounded-full h-1.5 overflow-hidden'>
                <div
                  className={`h-full bg-gradient-to-r ${item.gradient} transition-all duration-1000 ease-out w-full`}
                />
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
