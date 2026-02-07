'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Calendar,
  Clock,
  Eye,
  Heart,
  MessageCircle,
  Share,
  User,
  MoreHorizontal,
  Plus,
  Filter,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const recentActivities = [
  {
    id: 1,
    type: 'post_published',
    title: 'Nouveau post publié sur LinkedIn',
    description: 'Stratégies marketing pour 2024',
    time: 'Il y a 2 minutes',
    platform: 'LinkedIn',
    platformColor: 'bg-blue-600',
    stats: { views: 45, likes: 12, comments: 3 },
  },
  {
    id: 2,
    type: 'post_scheduled',
    title: 'Post programmé pour Facebook',
    description: 'Tips design UI/UX',
    time: 'Il y a 15 minutes',
    platform: 'Facebook',
    platformColor: 'bg-blue-500',
    scheduledFor: "18:00 aujourd'hui",
  },
  {
    id: 3,
    type: 'engagement',
    title: 'Forte interaction sur Instagram',
    description: 'Votre post photo a généré 150 likes',
    time: 'Il y a 1 heure',
    platform: 'Instagram',
    platformColor: 'bg-pink-500',
    stats: { views: 892, likes: 150, comments: 23 },
  },
  {
    id: 4,
    type: 'post_published',
    title: 'Article publié sur le blog',
    description: 'Guide complet Next.js 14',
    time: 'Il y a 3 heures',
    platform: 'Blog',
    platformColor: 'bg-purple-600',
    stats: { views: 234, likes: 28, comments: 8 },
  },
]

const upcomingPosts = [
  {
    id: 1,
    title: 'Tendances UI 2024',
    platform: 'LinkedIn',
    scheduledFor: "Aujourd'hui 18:00",
    status: 'ready',
    category: 'Design',
  },
  {
    id: 2,
    title: 'Tutorial React Hooks',
    platform: 'Twitter',
    scheduledFor: 'Demain 09:00',
    status: 'ready',
    category: 'Tech',
  },
  {
    id: 3,
    title: 'Behind the scenes',
    platform: 'Instagram',
    scheduledFor: 'Demain 14:00',
    status: 'draft',
    category: 'Lifestyle',
  },
  {
    id: 4,
    title: 'Product launch',
    platform: 'Facebook',
    scheduledFor: 'Vendredi 10:00',
    status: 'review',
    category: 'Business',
  },
]

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'post_published':
      return <Share className='w-4 h-4' />
    case 'post_scheduled':
      return <Clock className='w-4 h-4' />
    case 'engagement':
      return <Heart className='w-4 h-4' />
    default:
      return <Eye className='w-4 h-4' />
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'ready':
      return 'bg-green-100 text-green-700'
    case 'draft':
      return 'bg-yellow-100 text-yellow-700'
    case 'review':
      return 'bg-blue-100 text-blue-700'
    default:
      return 'bg-gray-100 text-gray-700'
  }
}

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'ready':
      return 'Prêt'
    case 'draft':
      return 'Brouillon'
    case 'review':
      return 'En révision'
    default:
      return status
  }
}

export function ActivityFeed() {
  return (
    <Card className='shadow-md border-0 bg-white'>
      <CardHeader className='pb-4'>
        <div className='flex items-center justify-between'>
          <div>
            <CardTitle className='text-lg font-semibold text-gray-900'>
              Activité récente
            </CardTitle>
            <p className='text-sm text-gray-600 mt-1'>
              Dernières actions et interactions
            </p>
          </div>
          <Button variant='outline' size='sm'>
            <Filter className='w-4 h-4' />
          </Button>
        </div>
      </CardHeader>
      <CardContent className='space-y-4'>
        {recentActivities.map(activity => (
          <div
            key={activity.id}
            className='flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors'
          >
            <div
              className={cn(
                'flex items-center justify-center w-8 h-8 rounded-full text-white',
                activity.platformColor
              )}
            >
              {getActivityIcon(activity.type)}
            </div>

            <div className='flex-1 min-w-0'>
              <div className='flex items-center gap-2 mb-1'>
                <p className='text-sm font-medium text-gray-900 truncate'>
                  {activity.title}
                </p>
                <Badge variant='secondary' className='text-xs'>
                  {activity.platform}
                </Badge>
              </div>

              <p className='text-sm text-gray-600 mb-2'>
                {activity.description}
              </p>

              {activity.stats && (
                <div className='flex items-center gap-4 text-xs text-gray-500'>
                  <div className='flex items-center gap-1'>
                    <Eye className='w-3 h-3' />
                    {activity.stats.views}
                  </div>
                  <div className='flex items-center gap-1'>
                    <Heart className='w-3 h-3' />
                    {activity.stats.likes}
                  </div>
                  <div className='flex items-center gap-1'>
                    <MessageCircle className='w-3 h-3' />
                    {activity.stats.comments}
                  </div>
                </div>
              )}

              {activity.scheduledFor && (
                <p className='text-xs text-blue-600 font-medium'>
                  Programmé pour {activity.scheduledFor}
                </p>
              )}

              <p className='text-xs text-gray-400 mt-1'>{activity.time}</p>
            </div>
          </div>
        ))}

        <div className='pt-4 border-t border-gray-200'>
          <Button variant='outline' className='w-full justify-center gap-2'>
            Voir toutes les activités
            <MoreHorizontal className='w-4 h-4' />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function ContentCalendar() {
  return (
    <Card className='shadow-md border-0 bg-white'>
      <CardHeader className='pb-4'>
        <div className='flex items-center justify-between'>
          <div>
            <CardTitle className='text-lg font-semibold text-gray-900'>
              Posts programmés
            </CardTitle>
            <p className='text-sm text-gray-600 mt-1'>
              Contenu à publier prochainement
            </p>
          </div>
          <Button size='sm' className='gap-2'>
            <Plus className='w-4 h-4' />
            Nouveau post
          </Button>
        </div>
      </CardHeader>
      <CardContent className='space-y-4'>
        {upcomingPosts.map(post => (
          <div
            key={post.id}
            className='flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors'
          >
            <div className='flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100'>
              <Calendar className='w-4 h-4 text-gray-600' />
            </div>

            <div className='flex-1 min-w-0'>
              <div className='flex items-center gap-2 mb-1'>
                <p className='text-sm font-medium text-gray-900 truncate'>
                  {post.title}
                </p>
                <Badge
                  variant='outline'
                  className={cn('text-xs', getStatusColor(post.status))}
                >
                  {getStatusLabel(post.status)}
                </Badge>
              </div>

              <div className='flex items-center gap-4 text-xs text-gray-500'>
                <div className='flex items-center gap-1'>
                  <span className='font-medium'>{post.platform}</span>
                </div>
                <div className='flex items-center gap-1'>
                  <Clock className='w-3 h-3' />
                  {post.scheduledFor}
                </div>
                <Badge variant='secondary' className='text-xs'>
                  {post.category}
                </Badge>
              </div>
            </div>

            <Button variant='ghost' size='sm'>
              <MoreHorizontal className='w-4 h-4' />
            </Button>
          </div>
        ))}

        <div className='pt-4 border-t border-gray-200'>
          <Button variant='outline' className='w-full justify-center gap-2'>
            <Calendar className='w-4 h-4' />
            Voir le calendrier complet
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
