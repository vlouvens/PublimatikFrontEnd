'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { PostModal } from '@/components/dashboard/post-modal-new'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Plus,
  Calendar as CalendarIcon,
  Clock,
  Target,
  TrendingUp,
  BookOpen,
  Filter,
  Grid,
  List,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { Post, CalendarEvent } from '@/types/dashboard'
import { EnhancedCalendar } from '@/components/calendar/enhanced-calendar'
import { useToast } from '@/components/ui/use-toast'

export default function CalendarPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { toast } = useToast()
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const [posts, setPosts] = useState<Post[]>([])
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [editPostId, setEditPostId] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month')

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      console.log('[Calendar] Aucune session - chargement des données de démo')
      // Charger des données de démo au lieu de rediriger
      loadDemoData()
      return
    }
    fetchPosts()
  }, [session, status, router])

  const loadDemoData = () => {
    console.log('[Calendar] Chargement des données de démonstration')
    
    // Données de démo pour le calendrier
    const demoEvents: CalendarEvent[] = [
      {
        id: '1',
        title: 'Nouvelle campagne marketing',
        start: new Date('2024-01-20T10:00:00'),
        end: new Date('2024-01-20T11:00:00'),
        resource: {
          status: 'SCHEDULED',
          platform: ['FACEBOOK', 'LINKEDIN'],
          content: 'Lancement de notre nouvelle campagne marketing digital',
        },
      },
      {
        id: '2',
        title: 'Post LinkedIn tendances',
        start: new Date('2024-01-22T14:30:00'),
        end: new Date('2024-01-22T15:30:00'),
        resource: {
          status: 'DRAFT',
          platform: ['LINKEDIN'],
          content: 'Les tendances du marketing digital en 2024',
        },
      },
      {
        id: '3',
        title: 'Publication Instagram',
        start: new Date('2024-01-25T16:00:00'),
        end: new Date('2024-01-25T17:00:00'),
        resource: {
          status: 'PUBLISHED',
          platform: ['INSTAGRAM'],
          content: 'Nouveaux produits disponibles',
        },
      },
    ]
    
    setCalendarEvents(demoEvents)
    setLoading(false)
  }

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts')
      if (response.ok) {
        const data = await response.json()
        const postsArray = data.posts || []
        setPosts(postsArray)
        // Convertir les posts en événements de calendrier
        const events = postsArray
          .filter((post: Post) => post.scheduledAt)
          .map((post: Post) => ({
            id: post.id,
            title: post.title,
            start: new Date(post.scheduledAt),
            end: new Date(
              new Date(post.scheduledAt).getTime() + 60 * 60 * 1000
            ), // 1 heure plus tard
            resource: {
              status: post.status,
              platform: Array.isArray(post.platform)
                ? post.platform
                : post.platform
                  ? [post.platform]
                  : [],
              content: post.content,
            },
          }))
        setCalendarEvents(events)
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des posts:', error)
      // En cas d'erreur, charger les données de démo
      loadDemoData()
    } finally {
      setLoading(false)
    }
  }

  const handleSlotSelect = (slotInfo: any) => {
    // Ouvrir le modal de création de post avec la date sélectionnée
    setSelectedDate(slotInfo.start || new Date())
    setEditPostId(null)
    setIsPostModalOpen(true)
  }

  const handleEditEvent = (event: CalendarEvent) => {
    setEditPostId(event.id)
    setIsPostModalOpen(true)
  }

  const handleDeleteEvent = async (eventId: string) => {
    try {
      const response = await fetch(`/api/posts/${eventId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        // Mettre à jour la liste des posts après suppression
        setPosts(posts.filter(post => post.id !== eventId))
        setCalendarEvents(calendarEvents.filter(event => event.id !== eventId))
        toast({
          title: 'Publication supprimée',
          description: 'La publication a été supprimée avec succès',
          variant: 'default',
        })
        return Promise.resolve()
      } else {
        const error = await response.json()
        toast({
          title: 'Erreur',
          description:
            error.message || 'Impossible de supprimer la publication',
          variant: 'destructive',
        })
        return Promise.reject(error)
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      toast({
        title: 'Erreur',
        description: 'Une erreur est survenue lors de la suppression',
        variant: 'destructive',
      })
      return Promise.reject(error)
    }
  }

  const handlePostSaved = () => {
    setIsPostModalOpen(false)
    setSelectedDate(null)
    setEditPostId(null)
    fetchPosts() // Recharger les posts après sauvegarde
  }

  const handleCloseModal = () => {
    setIsPostModalOpen(false)
    setSelectedDate(null)
    setEditPostId(null)
  }

  const upcomingPosts = posts
    .filter(
      post =>
        post.scheduledAt &&
        new Date(post.scheduledAt) > new Date() &&
        post.status === 'scheduled'
    )
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
    )

  const todayPosts = posts.filter(
    post =>
      post.scheduledAt &&
      new Date(post.scheduledAt).toDateString() === new Date().toDateString()
  )

  if (status === 'loading' || loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600'></div>
      </div>
    )
  }

  return (
    <div className='space-y-6 p-6'>
      {/* En-tête */}
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 flex items-center gap-3'>
            <CalendarIcon className='w-8 h-8 text-blue-600' />
            Calendrier de publication
          </h1>
          <p className='text-gray-600 mt-2'>
            Planifiez et gérez vos publications sur tous vos canaux
          </p>
        </div>
        <div className='mt-4 sm:mt-0 flex gap-3'>
          <div className='flex bg-gray-100 rounded-lg p-1'>
            {['month', 'week', 'day'].map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode as 'month' | 'week' | 'day')}
                className={`px-3 py-1 text-sm rounded-md transition-colors ${
                  viewMode === mode
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {mode === 'month'
                  ? 'Mois'
                  : mode === 'week'
                    ? 'Semaine'
                    : 'Jour'}
              </button>
            ))}
          </div>
          <Button
            onClick={() => {
              setSelectedDate(null) // Pas de date pré-sélectionnée pour le bouton général
              setIsPostModalOpen(true)
            }}
            className='gap-2'
          >
            <Plus className='w-4 h-4' />
            Nouveau post
          </Button>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-6'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Posts aujourd'hui
            </CardTitle>
            <CalendarIcon className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{todayPosts.length}</div>
            <p className='text-xs text-muted-foreground'>
              {todayPosts.length > 0
                ? 'Publications programmées'
                : 'Aucune publication'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>À venir</CardTitle>
            <Clock className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{upcomingPosts.length}</div>
            <p className='text-xs text-muted-foreground'>
              Prochaines publications
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Ce mois-ci</CardTitle>
            <TrendingUp className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {
                posts.filter(post => {
                  if (!post.scheduledAt) return false
                  const postDate = new Date(post.scheduledAt)
                  const now = new Date()
                  return (
                    postDate.getMonth() === now.getMonth() &&
                    postDate.getFullYear() === now.getFullYear()
                  )
                }).length
              }
            </div>
            <p className='text-xs text-muted-foreground'>
              Publications planifiées
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Brouillons</CardTitle>
            <BookOpen className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {posts.filter(post => post.status === 'draft').length}
            </div>
            <p className='text-xs text-muted-foreground'>
              En attente de planification
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Prochaines publications */}
      {upcomingPosts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Clock className='w-5 h-5' />
              Prochaines publications
            </CardTitle>
            <CardDescription>
              Vos {upcomingPosts.length} prochaines publications programmées
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {upcomingPosts.slice(0, 5).map(post => (
                <div
                  key={post.id}
                  className='flex items-center justify-between p-3 bg-gray-50 rounded-lg'
                >
                  <div className='flex-1'>
                    <h4 className='font-medium text-gray-900 line-clamp-1'>
                      {post.title}
                    </h4>
                    <div className='flex items-center gap-3 mt-1'>
                      <Badge variant='outline' className='text-xs'>
                        {post.platform}
                      </Badge>
                      <span className='text-xs text-gray-500'>
                        {new Date(post.scheduledAt).toLocaleString('fr-FR')}
                      </span>
                    </div>
                  </div>
                  <div className='flex items-center gap-2'>
                    <Badge
                      variant={
                        post.status === 'scheduled' ? 'default' : 'secondary'
                      }
                      className='text-xs'
                    >
                      {post.status === 'scheduled' ? 'Programmé' : post.status}
                    </Badge>
                  </div>
                </div>
              ))}
              {upcomingPosts.length > 5 && (
                <p className='text-sm text-gray-500 text-center'>
                  Et {upcomingPosts.length - 5} autre(s) publication(s)...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Vue Calendrier */}
      <Card className='min-h-[600px]'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <CalendarIcon className='w-5 h-5' />
            Calendrier de publication
          </CardTitle>
          <CardDescription>
            Planifiez et gérez vos publications sur tous vos canaux. Cliquez sur
            une date pour créer une nouvelle publication.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EnhancedCalendar
            events={calendarEvents}
            onSelectSlot={handleSlotSelect}
            onEditEvent={handleEditEvent}
            onDeleteEvent={handleDeleteEvent}
            isLoading={loading}
          />
        </CardContent>
      </Card>

      {/* Modal de création de post */}
      <PostModal
        isOpen={isPostModalOpen}
        onClose={handleCloseModal}
        onSave={handlePostSaved}
        selectedDate={selectedDate?.toISOString()}
        editPostId={editPostId || undefined}
      />
    </div>
  )
}
