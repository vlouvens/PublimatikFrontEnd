'use client'

import { useDashboardStats } from '@/hooks/useApi'
import { Card } from '@/components/ui/card'
import {
  FileText,
  Calendar,
  CheckCircle,
  Edit3,
  TrendingUp,
  Heart,
  MessageCircle,
  Share2,
} from 'lucide-react'

export function StatsCardsNew() {
  const { data: stats, isLoading, error } = useDashboardStats()

  if (isLoading) {
    return (
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
        {[...Array(4)].map((_, i) => (
          <Card key={i} className='p-6 animate-pulse'>
            <div className='h-4 bg-gray-200 rounded w-3/4 mb-2'></div>
            <div className='h-8 bg-gray-200 rounded w-1/2'></div>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Card className='p-6 mb-8'>
        <p className='text-red-600'>
          Erreur lors du chargement des statistiques
        </p>
      </Card>
    )
  }

  const statsData = [
    {
      title: 'Total Posts',
      value: stats?.totalPosts || 0,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Posts Programmés',
      value: stats?.scheduledPosts || 0,
      icon: Calendar,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'Posts Publiés',
      value: stats?.publishedPosts || 0,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Posts Programmés',
      value: stats?.scheduledPosts || 0,
      icon: Edit3,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
  ]

  const engagementData = [
    {
      title: "Taux d'engagement",
      value: `${(stats?.engagementRate || 0).toFixed(1)}%`,
      icon: Heart,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
    {
      title: 'Idées générées',
      value: stats?.ideasGenerated || 0,
      icon: MessageCircle,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Total Posts',
      value: stats?.totalPosts || 0,
      icon: Share2,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
    },
  ]

  return (
    <div className='space-y-8'>
      {/* Statistiques des posts */}
      <div>
        <h3 className='text-lg font-medium text-gray-900 mb-4'>
          Statistiques des Posts
        </h3>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
          {statsData.map(stat => (
            <Card key={stat.title} className='p-6'>
              <div className='flex items-center'>
                <div className={`flex-shrink-0 p-3 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className='ml-4'>
                  <p className='text-sm font-medium text-gray-500'>
                    {stat.title}
                  </p>
                  <p className='text-2xl font-semibold text-gray-900'>
                    {stat.value}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Statistiques d'engagement */}
      <div>
        <h3 className='text-lg font-medium text-gray-900 mb-4'>Engagement</h3>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
          {engagementData.map(stat => (
            <Card key={stat.title} className='p-6'>
              <div className='flex items-center'>
                <div className={`flex-shrink-0 p-3 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className='ml-4'>
                  <p className='text-sm font-medium text-gray-500'>
                    {stat.title}
                  </p>
                  <p className='text-2xl font-semibold text-gray-900'>
                    {stat.value}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
