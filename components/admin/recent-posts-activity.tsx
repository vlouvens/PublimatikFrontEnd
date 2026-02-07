'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  MessageSquare,
  Eye,
  Heart,
  Share,
} from 'lucide-react'

const recentPosts = [
  {
    id: '1',
    title: 'Nouveau produit révolutionnaire lancé !',
    content:
      'Découvrez notre dernière innovation qui va changer la donne dans notre secteur...',
    author: 'Marie Martin',
    platform: 'LinkedIn',
    status: 'published',
    engagement: {
      views: 2540,
      likes: 147,
      comments: 23,
      shares: 31,
    },
    publishedAt: '2024-07-19T10:30:00',
    performance: 'high',
  },
  {
    id: '2',
    title: 'Tips pour optimiser votre productivité',
    content:
      '5 astuces simples mais efficaces pour améliorer votre workflow quotidien...',
    author: 'Jean Dupont',
    platform: 'Twitter',
    status: 'scheduled',
    engagement: {
      views: 0,
      likes: 0,
      comments: 0,
      shares: 0,
    },
    scheduledFor: '2024-07-20T14:00:00',
    performance: 'pending',
  },
  {
    id: '3',
    title: 'Retour sur notre événement corporate',
    content: 'Une journée exceptionnelle avec nos partenaires et clients...',
    author: 'Sophie Bernard',
    platform: 'Instagram',
    status: 'published',
    engagement: {
      views: 890,
      likes: 76,
      comments: 12,
      shares: 8,
    },
    publishedAt: '2024-07-18T16:45:00',
    performance: 'medium',
  },
  {
    id: '4',
    title: 'Analyse de marché Q2 2024',
    content: 'Les tendances qui marquent ce second trimestre...',
    author: 'Pierre Durand',
    platform: 'LinkedIn',
    status: 'draft',
    engagement: {
      views: 0,
      likes: 0,
      comments: 0,
      shares: 0,
    },
    performance: 'pending',
  },
]

function getStatusBadge(status: string) {
  switch (status) {
    case 'published':
      return <Badge className='bg-green-100 text-green-700'>Publié</Badge>
    case 'scheduled':
      return <Badge className='bg-blue-100 text-blue-700'>Programmé</Badge>
    case 'draft':
      return <Badge className='bg-gray-100 text-gray-700'>Brouillon</Badge>
    case 'failed':
      return <Badge className='bg-red-100 text-red-700'>Échec</Badge>
    default:
      return <Badge variant='outline'>{status}</Badge>
  }
}

function getPerformanceIndicator(performance: string) {
  switch (performance) {
    case 'high':
      return <TrendingUp className='w-4 h-4 text-green-600' />
    case 'low':
      return <TrendingDown className='w-4 h-4 text-red-600' />
    case 'medium':
      return <TrendingUp className='w-4 h-4 text-yellow-600' />
    default:
      return <Clock className='w-4 h-4 text-gray-600' />
  }
}

function getPlatformColor(platform: string) {
  switch (platform.toLowerCase()) {
    case 'linkedin':
      return 'bg-blue-600'
    case 'twitter':
      return 'bg-sky-500'
    case 'instagram':
      return 'bg-gradient-to-r from-purple-500 to-pink-500'
    case 'facebook':
      return 'bg-blue-700'
    default:
      return 'bg-gray-600'
  }
}

function formatDateTime(dateString: string) {
  return new Date(dateString).toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatNumber(num: number) {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

export function RecentPostsActivity() {
  return (
    <Card className='shadow-md border-0 bg-white'>
      <div className='p-6 border-b border-gray-200'>
        <div className='flex items-center justify-between'>
          <div>
            <h3 className='text-lg font-semibold text-gray-900'>
              Activité récente des posts
            </h3>
            <p className='text-sm text-gray-600 mt-1'>
              Dernières publications et leurs performances
            </p>
          </div>
          <Button variant='outline' size='sm'>
            Voir tout
          </Button>
        </div>
      </div>

      <CardContent className='p-0'>
        <div className='divide-y divide-gray-200'>
          {recentPosts.map(post => (
            <div
              key={post.id}
              className='p-6 hover:bg-gray-50 transition-colors'
            >
              <div className='flex items-start justify-between gap-4'>
                <div className='flex-1 min-w-0'>
                  <div className='flex items-center gap-3 mb-2'>
                    <div
                      className={`w-3 h-3 rounded-full ${getPlatformColor(post.platform)}`}
                    />
                    <span className='text-sm font-medium text-gray-900'>
                      {post.platform}
                    </span>
                    {getStatusBadge(post.status)}
                    {post.performance !== 'pending' && (
                      <div className='flex items-center gap-1'>
                        {getPerformanceIndicator(post.performance)}
                      </div>
                    )}
                  </div>

                  <h4 className='text-base font-semibold text-gray-900 mb-2 line-clamp-1'>
                    {post.title}
                  </h4>

                  <p className='text-sm text-gray-600 mb-3 line-clamp-2'>
                    {post.content}
                  </p>

                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-4 text-sm text-gray-500'>
                      <span>Par {post.author}</span>
                      <span>
                        {post.status === 'scheduled' && post.scheduledFor
                          ? `Programmé pour ${formatDateTime(post.scheduledFor)}`
                          : post.publishedAt
                            ? `Publié ${formatDateTime(post.publishedAt)}`
                            : 'Brouillon'}
                      </span>
                    </div>
                  </div>
                </div>

                {post.status === 'published' && (
                  <div className='flex items-center gap-4 text-sm'>
                    <div className='flex items-center gap-1 text-gray-600'>
                      <Eye className='w-4 h-4' />
                      {formatNumber(post.engagement.views)}
                    </div>
                    <div className='flex items-center gap-1 text-red-600'>
                      <Heart className='w-4 h-4' />
                      {formatNumber(post.engagement.likes)}
                    </div>
                    <div className='flex items-center gap-1 text-blue-600'>
                      <MessageSquare className='w-4 h-4' />
                      {formatNumber(post.engagement.comments)}
                    </div>
                    <div className='flex items-center gap-1 text-green-600'>
                      <Share className='w-4 h-4' />
                      {formatNumber(post.engagement.shares)}
                    </div>
                  </div>
                )}

                {post.status === 'scheduled' && (
                  <div className='flex items-center gap-2 text-sm'>
                    <Clock className='w-4 h-4 text-blue-600' />
                    <span className='text-blue-600 font-medium'>
                      En attente
                    </span>
                  </div>
                )}

                {post.status === 'draft' && (
                  <div className='flex items-center gap-2 text-sm'>
                    <AlertTriangle className='w-4 h-4 text-yellow-600' />
                    <span className='text-yellow-600 font-medium'>
                      Brouillon
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className='p-6 border-t border-gray-200 bg-gray-50'>
          <div className='text-center'>
            <Button variant='outline' className='w-full'>
              Voir tous les posts récents
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
