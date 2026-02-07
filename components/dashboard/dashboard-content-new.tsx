'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { CalendarView } from '@/components/calendar/calendar-view'
import { PostModal } from '@/components/dashboard/post-modal'
import { AISuggestions } from '@/components/dashboard/ai-suggestions'
import { useQuery } from 'react-query'
import { Button } from '@/components/ui/button'
import { Plus, Sparkles, Calendar, BarChart3, FileText } from 'lucide-react'
import { useDashboardLanguage } from '@/hooks/useDashboardLanguage'
import { Post, CalendarEvent, DashboardStats } from '@/types/dashboard'

export function DashboardContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const [isAISuggestionsOpen, setIsAISuggestionsOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const { t, currentLanguage } = useDashboardLanguage()

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  // Fetch posts
  const {
    data: postsData,
    isLoading: postsLoading,
    refetch: refetchPosts,
  } = useQuery(
    'posts',
    async () => {
      const response = await fetch('/api/posts')
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des posts')
      }
      return response.json()
    },
    {
      enabled: !!session,
    }
  )

  // Fetch dashboard stats
  const { data: statsResponse, isLoading: statsLoading } = useQuery(
    'dashboard-stats',
    async () => {
      const response = await fetch('/api/dashboard/stats')
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des statistiques')
      }
      return response.json()
    },
    {
      enabled: !!session,
    }
  )

  // Extraire les stats de la réponse
  const statsData = statsResponse?.stats

  const handleCreatePost = () => {
    setSelectedPost(null)
    setIsPostModalOpen(true)
  }

  const handleEditPost = (post: Post) => {
    setSelectedPost(post)
    setIsPostModalOpen(true)
  }

  const handlePostSaved = () => {
    setIsPostModalOpen(false)
    setSelectedPost(null)
    refetchPosts()
  }

  const handleDeletePost = async (postId: string) => {
    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        refetchPosts()
      } else {
        console.error('Error deleting post')
      }
    } catch (error) {
      console.error('Error deleting post:', error)
    }
  }

  const handleEventClick = (event: any) => {
    const post = postsData?.posts?.find((p: Post) => p.id === event.id)
    if (post) {
      handleEditPost(post)
    }
  }

  // Transform posts for calendar
  const calendarEvents =
    postsData?.posts?.map((post: Post) => ({
      id: post.id,
      title: post.title,
      start: new Date(post.scheduledAt),
      end: new Date(post.scheduledAt),
      resource: {
        status: post.status,
        platform: post.platform,
        content: post.content,
      },
    })) || []

  if (status === 'loading') {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600'></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className='space-y-6'>
      {/* Header Section - Aligné au même niveau que le sidebar */}
      <div className='relative bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 shadow-xl text-white overflow-hidden'>
        {/* Background Pattern */}
        <div className='absolute inset-0 bg-black/10'>
          <div className='absolute inset-0 bg-gradient-to-r from-white/5 to-transparent'></div>
        </div>

        <div className='relative px-6 py-8 sm:py-10 lg:px-8'>
          <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between'>
            <div className='mb-6 lg:mb-0'>
              <h1 className='text-4xl sm:text-5xl font-bold mb-3 bg-gradient-to-r from-white to-blue-100 bg-clip-text'>
                {t('dashboard')}
              </h1>
              <p className='text-blue-100 text-lg sm:text-xl font-medium'>
                {t('welcome')}, {session.user?.name} 👋
              </p>
            </div>

            <div className='flex flex-col sm:flex-row gap-4'>
              <Button
                onClick={handleCreatePost}
                className='bg-white text-blue-700 hover:bg-blue-50 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 font-semibold'
              >
                <Plus className='h-5 w-5 mr-2' />
                Créer un Post
              </Button>

              <Button
                onClick={() => setIsAISuggestionsOpen(true)}
                variant='outline'
                className='bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm font-semibold'
              >
                <Sparkles className='h-5 w-5 mr-2' />
                Générer des idées
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className='px-6 lg:px-8'>
        <StatsCards stats={statsData} isLoading={statsLoading} />
      </div>

      {/* Calendar Section */}
      <div className='px-6 lg:px-8'>
        <div className='bg-white rounded-2xl shadow-xl overflow-hidden'>
          <div className='p-6 sm:p-8'>
            <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6'>
              <div className='mb-4 lg:mb-0'>
                <h2 className='text-2xl sm:text-3xl font-bold text-gray-900 flex items-center'>
                  <Calendar className='h-8 w-8 mr-3 text-blue-600' />
                  Calendrier de Contenu
                </h2>
                <p className='text-gray-600 mt-1'>
                  Planifiez et organisez votre contenu
                </p>
              </div>

              <div className='flex flex-col sm:flex-row gap-3'>
                <Button
                  variant='outline'
                  onClick={() => router.push('/dashboard/analytics')}
                  className='border-gray-300 hover:border-blue-500 hover:text-blue-600 transition-colors'
                >
                  <BarChart3 className='h-4 w-4 mr-2' />
                  Voir Analytics
                </Button>
                <Button
                  variant='outline'
                  onClick={() => router.push('/dashboard/posts')}
                  className='border-gray-300 hover:border-blue-500 hover:text-blue-600 transition-colors'
                >
                  <FileText className='h-4 w-4 mr-2' />
                  Gérer Posts
                </Button>
              </div>
            </div>

            <div className='calendar-container'>
              {postsLoading ? (
                <div className='flex items-center justify-center py-12'>
                  <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
                </div>
              ) : (
                <CalendarView
                  events={calendarEvents}
                  onEventClick={handleEventClick}
                />
              )}

              {/* Empty state */}
              {!postsLoading &&
                (!calendarEvents || calendarEvents.length === 0) && (
                  <div className='text-center py-12'>
                    <Calendar className='mx-auto h-12 w-12 text-gray-400 mb-4' />
                    <h3 className='text-lg font-medium text-gray-900 mb-2'>
                      Aucun post encore
                    </h3>
                    <p className='text-gray-500 mb-6'>
                      Commencez à planifier votre contenu
                    </p>
                    <Button
                      onClick={handleCreatePost}
                      className='bg-blue-600 hover:bg-blue-700'
                    >
                      <Plus className='h-4 w-4 mr-2' />
                      {t('createFirst')}
                    </Button>
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <PostModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onSave={handlePostSaved}
        post={selectedPost}
      />

      <AISuggestions
        isOpen={isAISuggestionsOpen}
        onClose={() => setIsAISuggestionsOpen(false)}
        onSelectSuggestion={suggestion => {
          setSelectedPost({
            id: '',
            title: suggestion.title,
            content: suggestion.content,
            scheduledAt: new Date().toISOString(),
            status: 'DRAFT',
            platform: suggestion.platform || [],
            tags: suggestion.tags || [],
          })
          setIsAISuggestionsOpen(false)
          setIsPostModalOpen(true)
        }}
      />
    </div>
  )
}
