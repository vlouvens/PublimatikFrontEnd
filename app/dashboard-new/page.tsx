'use client'

import { useState } from 'react'
import { DashboardLayoutNew } from '@/components/dashboard/layout-new'
import { StatsCardsNew } from '@/components/dashboard/stats-cards-new'
import { CalendarViewSimple } from '@/components/calendar/calendar-simple'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Plus, Calendar, FileText, Edit3, Eye, Clock } from 'lucide-react'

interface Post {
  id: string
  title: string
  content: string
  scheduledDate: string
  channel: string
  status: 'draft' | 'scheduled' | 'published'
  userId: string
  createdAt: string
  updatedAt: string
}

export default function DashboardPageNew() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)

  // Mock data for now
  const posts: Post[] = []
  const isLoading = false

  const handleCreatePost = () => {
    setSelectedPost(null)
    setIsModalOpen(true)
  }

  const handleEditPost = (post: Post) => {
    setSelectedPost(post)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedPost(null)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800'
      case 'scheduled':
        return 'bg-yellow-100 text-yellow-800'
      case 'published':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft':
        return <Edit3 className='h-4 w-4' />
      case 'scheduled':
        return <Clock className='h-4 w-4' />
      case 'published':
        return <Eye className='h-4 w-4' />
      default:
        return <FileText className='h-4 w-4' />
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'draft':
        return 'Brouillon'
      case 'scheduled':
        return 'Programmé'
      case 'published':
        return 'Publié'
      default:
        return 'Inconnu'
    }
  }

  // Trier les posts par date de création (plus récents en premier)
  const sortedPosts = [...posts].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  return (
    <DashboardLayoutNew>
      <div className='p-6 space-y-8'>
        {/* En-tête */}
        <div className='flex justify-between items-center'>
          <div>
            <h1 className='text-2xl font-bold text-gray-900'>Dashboard</h1>
            <p className='text-gray-600'>
              Gérez votre contenu et planifiez vos publications
            </p>
          </div>
          <Button
            onClick={handleCreatePost}
            className='flex items-center space-x-2'
          >
            <Plus className='h-4 w-4' />
            <span>Créer un post</span>
          </Button>
        </div>

        {/* Cartes de statistiques */}
        <StatsCardsNew />

        {/* Contenu principal */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
          {/* Calendrier */}
          <div className='lg:col-span-1'>
            <CalendarViewSimple
              onSelectEvent={handleEditPost}
              onSelectSlot={handleCreatePost}
            />
          </div>

          {/* Liste des posts récents */}
          <div className='lg:col-span-1'>
            <Card className='p-6'>
              <div className='flex items-center justify-between mb-6'>
                <h2 className='text-xl font-semibold text-gray-900 flex items-center'>
                  <FileText className='h-5 w-5 mr-2' />
                  Posts récents
                </h2>
                <Button variant='outline' size='sm' onClick={handleCreatePost}>
                  <Plus className='h-4 w-4 mr-2' />
                  Nouveau
                </Button>
              </div>

              {isLoading ? (
                <div className='space-y-4'>
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className='animate-pulse'>
                      <div className='h-4 bg-gray-200 rounded w-3/4 mb-2'></div>
                      <div className='h-3 bg-gray-200 rounded w-1/2'></div>
                    </div>
                  ))}
                </div>
              ) : sortedPosts.length === 0 ? (
                <div className='text-center py-8'>
                  <FileText className='h-12 w-12 text-gray-300 mx-auto mb-4' />
                  <p className='text-gray-500'>Aucun post pour le moment</p>
                  <Button
                    variant='outline'
                    className='mt-4'
                    onClick={handleCreatePost}
                  >
                    Créer votre premier post
                  </Button>
                </div>
              ) : (
                <div className='space-y-4 max-h-96 overflow-y-auto'>
                  {sortedPosts.slice(0, 10).map(post => (
                    <div
                      key={post.id}
                      className='p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors cursor-pointer'
                      onClick={() => handleEditPost(post)}
                    >
                      <div className='flex items-start justify-between'>
                        <div className='flex-1 min-w-0'>
                          <h3 className='text-sm font-medium text-gray-900 truncate'>
                            {post.title}
                          </h3>
                          <p className='text-sm text-gray-500 mt-1 line-clamp-2'>
                            {post.content}
                          </p>
                          <div className='flex items-center space-x-4 mt-2'>
                            <span className='text-xs text-gray-500'>
                              {post.channel}
                            </span>
                            <span className='text-xs text-gray-500'>
                              {new Date(post.scheduledDate).toLocaleDateString(
                                'fr-FR',
                                {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                }
                              )}
                            </span>
                          </div>
                        </div>
                        <div className='ml-4 flex-shrink-0'>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(post.status)}`}
                          >
                            {getStatusIcon(post.status)}
                            <span className='ml-1'>
                              {getStatusLabel(post.status)}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Actions rapides */}
        <Card className='p-6'>
          <h2 className='text-lg font-semibold text-gray-900 mb-4'>
            Actions rapides
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <Button
              variant='outline'
              className='h-auto p-4 flex flex-col items-center space-y-2'
              onClick={handleCreatePost}
            >
              <Plus className='h-8 w-8' />
              <span>Créer un post</span>
            </Button>
            <Button
              variant='outline'
              className='h-auto p-4 flex flex-col items-center space-y-2'
              onClick={() => window.open('/ideas', '_self')}
            >
              <Calendar className='h-8 w-8' />
              <span>Planifier</span>
            </Button>
            <Button
              variant='outline'
              className='h-auto p-4 flex flex-col items-center space-y-2'
              onClick={() => window.open('/ideas', '_self')}
            >
              <FileText className='h-8 w-8' />
              <span>Idées de contenu</span>
            </Button>
          </div>
        </Card>
      </div>

      {/* Modal de création/édition de post - TODO: Implémenter */}
      {isModalOpen && (
        <div className='fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center'>
          <div className='bg-white p-6 rounded-lg max-w-md w-full mx-4'>
            <h2 className='text-lg font-semibold mb-4'>Nouveau post</h2>
            <p className='text-gray-600 mb-4'>
              Fonctionnalité en développement...
            </p>
            <button
              onClick={handleCloseModal}
              className='px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </DashboardLayoutNew>
  )
}
