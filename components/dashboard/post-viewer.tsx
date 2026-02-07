'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  X,
  Calendar,
  Clock,
  Eye,
  Users,
  BarChart3,
  CheckCircle,
  AlertCircle,
  Edit,
  Pause,
} from 'lucide-react'

interface PostViewerProps {
  isOpen: boolean
  onClose: () => void
  post: {
    id: string
    title: string
    content: string
    platform: string[]
    scheduledAt: string
    status: 'scheduled' | 'published' | 'failed' | 'draft' | 'paused'
    engagement?: {
      views: number
      likes: number
      shares: number
      comments: number
    }
    tags: string[]
    createdAt: string
  } | null
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'scheduled':
      return 'bg-blue-100 text-blue-800 border-blue-200'
    case 'published':
      return 'bg-green-100 text-green-800 border-green-200'
    case 'failed':
      return 'bg-red-100 text-red-800 border-red-200'
    case 'draft':
      return 'bg-gray-100 text-gray-800 border-gray-200'
    case 'paused':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'scheduled':
      return <Clock className='w-4 h-4' />
    case 'published':
      return <CheckCircle className='w-4 h-4' />
    case 'failed':
      return <AlertCircle className='w-4 h-4' />
    case 'draft':
      return <Edit className='w-4 h-4' />
    case 'paused':
      return <Pause className='w-4 h-4' />
    default:
      return <Clock className='w-4 h-4' />
  }
}

const getPlatformColor = (platform: string) => {
  switch (platform) {
    case 'Facebook':
      return 'bg-blue-100 text-blue-700 border-blue-200'
    case 'Instagram':
      return 'bg-pink-100 text-pink-700 border-pink-200'
    case 'Twitter':
      return 'bg-sky-100 text-sky-700 border-sky-200'
    case 'LinkedIn':
      return 'bg-indigo-100 text-indigo-700 border-indigo-200'
    case 'TikTok':
      return 'bg-black text-white border-gray-800'
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function PostViewer({ isOpen, onClose, post }: PostViewerProps) {
  if (!post) return null

  const isViewable = post.status === 'scheduled' || post.status === 'published'

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-w-4xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <div className='flex items-center justify-between'>
            <DialogTitle className='text-2xl font-bold text-gray-900 flex items-center gap-3'>
              <Eye className='w-6 h-6 text-blue-600' />
              Visualisation du Post
            </DialogTitle>
            <Button
              variant='ghost'
              size='sm'
              onClick={onClose}
              className='h-8 w-8 p-0 hover:bg-gray-100'
            >
              <X className='w-4 h-4' />
            </Button>
          </div>
        </DialogHeader>

        <div className='space-y-6'>
          {/* En-tête avec statut et titre */}
          <Card className='border-0 shadow-sm'>
            <CardHeader className='pb-4'>
              <div className='flex items-start justify-between mb-4'>
                <div className='flex items-center gap-3'>
                  <div
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border-2 ${getStatusColor(post.status)}`}
                  >
                    {getStatusIcon(post.status)}
                    {post.status === 'scheduled'
                      ? 'Programmé'
                      : post.status === 'published'
                        ? 'Publié'
                        : post.status === 'failed'
                          ? 'Échec'
                          : post.status === 'draft'
                            ? 'Brouillon'
                            : 'En pause'}
                  </div>
                </div>
                <div className='text-right'>
                  <div className='text-sm text-gray-500'>Créé le</div>
                  <div className='font-medium'>{formatDate(post.createdAt)}</div>
                </div>
              </div>
              <CardTitle className='text-2xl text-gray-900 mb-2'>
                {post.title}
              </CardTitle>
              <div className='flex items-center gap-4 text-sm text-gray-600'>
                <div className='flex items-center gap-2'>
                  <Calendar className='w-4 h-4' />
                  <span>Programmé pour : {formatDate(post.scheduledAt)}</span>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Plateformes et tags */}
          <Card className='border-0 shadow-sm'>
            <CardContent className='p-6'>
              <div className='space-y-4'>
                <div>
                  <h3 className='font-semibold text-gray-900 mb-3'>Plateformes ciblées</h3>
                  <div className='flex items-center gap-2 flex-wrap'>
                    {post.platform.map((platform, index) => (
                      <Badge
                        key={index}
                        variant='outline'
                        className={`${getPlatformColor(platform)} text-sm border-2 px-3 py-1`}
                      >
                        {platform}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className='font-semibold text-gray-900 mb-3'>Tags</h3>
                  <div className='flex items-center gap-2 flex-wrap'>
                    {post.tags.map((tag, index) => (
                      <Badge
                        key={index}
                        variant='secondary'
                        className='text-sm bg-gray-100 text-gray-700 px-3 py-1'
                      >
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contenu du post */}
          <Card className='border-0 shadow-sm'>
            <CardHeader>
              <CardTitle className='text-lg text-gray-900'>Contenu</CardTitle>
            </CardHeader>
            <CardContent>
              <div className='bg-gray-50 rounded-lg p-4'>
                <p className='text-gray-700 whitespace-pre-wrap leading-relaxed'>
                  {post.content}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Statistiques d'engagement (si publié) */}
          {post.engagement && post.status === 'published' && (
            <Card className='border-0 shadow-sm'>
              <CardHeader>
                <CardTitle className='text-lg text-gray-900 flex items-center gap-2'>
                  <BarChart3 className='w-5 h-5 text-blue-600' />
                  Statistiques d'engagement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                  <div className='text-center p-4 bg-blue-50 rounded-lg'>
                    <div className='text-2xl font-bold text-blue-900'>
                      {post.engagement.views.toLocaleString()}
                    </div>
                    <div className='text-sm text-blue-600'>Vues</div>
                  </div>
                  <div className='text-center p-4 bg-green-50 rounded-lg'>
                    <div className='text-2xl font-bold text-green-900'>
                      {post.engagement.likes.toLocaleString()}
                    </div>
                    <div className='text-sm text-green-600'>J'aime</div>
                  </div>
                  <div className='text-center p-4 bg-purple-50 rounded-lg'>
                    <div className='text-2xl font-bold text-purple-900'>
                      {post.engagement.shares.toLocaleString()}
                    </div>
                    <div className='text-sm text-purple-600'>Partages</div>
                  </div>
                  <div className='text-center p-4 bg-orange-50 rounded-lg'>
                    <div className='text-2xl font-bold text-orange-900'>
                      {post.engagement.comments.toLocaleString()}
                    </div>
                    <div className='text-sm text-orange-600'>Commentaires</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Message d'information pour les posts non visualisables */}
          {!isViewable && (
            <Card className='border-0 shadow-sm border-yellow-200 bg-yellow-50'>
              <CardContent className='p-6'>
                <div className='flex items-center gap-3 text-yellow-800'>
                  <AlertCircle className='w-5 h-5' />
                  <div>
                    <h3 className='font-semibold'>Post non visualisable</h3>
                    <p className='text-sm'>
                      Seuls les posts programmés et publiés peuvent être visualisés.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className='flex justify-end gap-3 pt-4 border-t'>
            <Button variant='outline' onClick={onClose}>
              Fermer
            </Button>
            {isViewable && (
              <Button className='bg-blue-600 hover:bg-blue-700'>
                <Edit className='w-4 h-4 mr-2' />
                Modifier
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
