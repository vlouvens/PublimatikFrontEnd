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
import { EventDropHandler } from '@/components/calendar/event-drop-handler'
import { useToast } from '@/components/ui/use-toast'

export default function CalendarPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const [posts, setPosts] = useState<Post[]>([])
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [editPostId, setEditPostId] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/login')
      return
    }
    fetchPosts()
  }, [session, status, router])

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
              platform: post.platform,
              content: post.content,
            },
          }))
        setCalendarEvents(events)
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des posts:', error)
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

  const handleEventDrop = async (
    event: CalendarEvent,
    start: Date,
    end: Date
  ) => {
    try {
      // Trouver le post correspondant à l'événement
      const post = posts.find(p => p.id === event.id)
      if (!post) {
        throw new Error('Publication non trouvée')
      }

      // Appeler l'API pour mettre à jour la date programmée
      const response = await fetch(`/api/posts/${event.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...post,
          scheduledAt: start.toISOString(),
        }),
      })

      if (response.ok) {
        // Mettre à jour les états locaux
        const updatedPosts = posts.map(p =>
          p.id === event.id ? { ...p, scheduledAt: start.toISOString() } : p
        )
        setPosts(updatedPosts)

        // Mettre à jour les événements du calendrier
        const updatedEvents = calendarEvents.map(e =>
          e.id === event.id
            ? {
                ...e,
                start,
                end: new Date(start.getTime() + 60 * 60 * 1000), // 1 heure plus tard
              }
            : e
        )
        setCalendarEvents(updatedEvents)

        return Promise.resolve()
      } else {
        const errorData = await response.json()
        return Promise.reject(
          errorData.message || 'Erreur lors de la mise à jour'
        )
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la date:', error)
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

  // Déterminer le post à éditer
  const postToEdit = editPostId
    ? posts.find(post => post.id === editPostId)
    : null

  return (
    <div className='container mx-auto p-6'>
      <div className='flex flex-col md:flex-row justify-between items-start md:items-center mb-8'>
        <div>
          <h1 className='text-3xl font-bold mb-2'>Calendrier de Publication</h1>
          <p className='text-gray-500'>
            Planifiez et gérez vos publications sur différentes plateformes
          </p>
        </div>

        <Button
          onClick={() => {
            setSelectedDate(new Date())
            setEditPostId(null)
            setIsPostModalOpen(true)
          }}
          className='mt-4 md:mt-0'
        >
          <Plus className='w-4 h-4 mr-2' />
          Nouvelle publication
        </Button>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-4 gap-6'>
        <div className='lg:col-span-3'>
          <Card className='shadow-md'>
            <CardContent className='p-4'>
              {/* Utiliser EventDropHandler pour ajouter la fonctionnalité de glisser-déposer */}
              <EventDropHandler onEventDrop={handleEventDrop}>
                <EnhancedCalendar
                  events={calendarEvents}
                  onSelectSlot={handleSlotSelect}
                  onEditEvent={handleEditEvent}
                  onDeleteEvent={handleDeleteEvent}
                  isLoading={loading}
                />
              </EventDropHandler>
            </CardContent>
          </Card>
        </div>

        <div className='space-y-6'>
          <Card className='shadow-md'>
            <CardHeader className='pb-2'>
              <div className='flex justify-between items-center'>
                <CardTitle className='text-lg'>Aujourd'hui</CardTitle>
                <Badge variant='outline' className='font-normal'>
                  {todayPosts.length}
                </Badge>
              </div>
              <CardDescription>
                Publications prévues pour aujourd'hui
              </CardDescription>
            </CardHeader>
            <CardContent className='p-4'>
              {todayPosts.length > 0 ? (
                <div className='space-y-3'>
                  {todayPosts.map(post => (
                    <div key={post.id} className='p-3 bg-gray-50 rounded-lg'>
                      <div className='font-medium truncate'>{post.title}</div>
                      <div className='text-sm text-gray-500 flex items-center gap-2 mt-1'>
                        <Clock className='w-3 h-3' />
                        {new Date(post.scheduledAt).toLocaleTimeString('fr', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}

                        {post.platform && post.platform.length > 0 && (
                          <div className='flex items-center gap-1 ml-2'>
                            {post.platform.map((platform, index) => (
                              <Badge
                                key={index}
                                variant='outline'
                                className='text-xs'
                              >
                                {platform}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className='text-center py-6 text-gray-500'>
                  Aucune publication prévue aujourd'hui
                </div>
              )}
            </CardContent>
          </Card>

          <Card className='shadow-md'>
            <CardHeader className='pb-2'>
              <div className='flex justify-between items-center'>
                <CardTitle className='text-lg'>À venir</CardTitle>
                <Badge variant='outline' className='font-normal'>
                  {upcomingPosts.length}
                </Badge>
              </div>
              <CardDescription>
                Prochaines publications programmées
              </CardDescription>
            </CardHeader>
            <CardContent className='p-4'>
              {upcomingPosts.length > 0 ? (
                <div className='space-y-3'>
                  {upcomingPosts.slice(0, 5).map(post => (
                    <div
                      key={post.id}
                      className='p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100'
                      onClick={() => {
                        setEditPostId(post.id)
                        setIsPostModalOpen(true)
                      }}
                    >
                      <div className='font-medium truncate'>{post.title}</div>
                      <div className='text-sm text-gray-500 flex items-center gap-2 mt-1'>
                        <CalendarIcon className='w-3 h-3' />
                        {new Date(post.scheduledAt).toLocaleDateString('fr', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  ))}

                  {upcomingPosts.length > 5 && (
                    <div className='text-center text-sm text-blue-600 mt-2'>
                      + {upcomingPosts.length - 5} autres publications
                    </div>
                  )}
                </div>
              ) : (
                <div className='text-center py-6 text-gray-500'>
                  Aucune publication programmée
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {isPostModalOpen && (
        <PostModal
          isOpen={isPostModalOpen}
          onClose={handleCloseModal}
          onSave={handlePostSaved}
          selectedDate={selectedDate?.toISOString()}
          post={postToEdit}
        />
      )}
    </div>
  )
}
