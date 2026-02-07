'use client'

import { useMemo } from 'react'
import { usePosts } from '@/hooks/useApi'
import { Card } from '@/components/ui/card'
import { Calendar as CalendarIcon, Clock, Eye, Edit3 } from 'lucide-react'
import type { Post } from '@/hooks/useApi'

interface CalendarViewProps {
  onSelectEvent?: (post: Post) => void
  onSelectSlot?: (date: Date) => void
}

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
const MONTHS = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
]

export function CalendarViewSimple({
  onSelectEvent,
  onSelectSlot,
}: CalendarViewProps) {
  const { data: posts = [], isLoading, error } = usePosts()
  const currentDate = new Date()
  const currentMonth = currentDate.getMonth()
  const currentYear = currentDate.getFullYear()

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay()

  const postsByDate = useMemo(() => {
    const postsMap: { [key: string]: Post[] } = {}

    posts.forEach(post => {
      const date = new Date(post.scheduledDate)
      const dateKey = `${date.getDate()}-${date.getMonth()}-${date.getFullYear()}`

      if (!postsMap[dateKey]) {
        postsMap[dateKey] = []
      }
      postsMap[dateKey].push(post)
    })

    return postsMap
  }, [posts])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-200 text-gray-700'
      case 'scheduled':
        return 'bg-yellow-200 text-yellow-800'
      case 'published':
        return 'bg-green-200 text-green-800'
      default:
        return 'bg-gray-200 text-gray-700'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft':
        return <Edit3 className='h-3 w-3' />
      case 'scheduled':
        return <Clock className='h-3 w-3' />
      case 'published':
        return <Eye className='h-3 w-3' />
      default:
        return <Edit3 className='h-3 w-3' />
    }
  }

  const handleDateClick = (day: number) => {
    if (onSelectSlot) {
      const selectedDate = new Date(currentYear, currentMonth, day)
      onSelectSlot(selectedDate)
    }
  }

  if (isLoading) {
    return (
      <Card className='p-6'>
        <div className='animate-pulse'>
          <div className='h-96 bg-gray-200 rounded'></div>
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className='p-6'>
        <p className='text-red-600'>Erreur lors du chargement du calendrier</p>
      </Card>
    )
  }

  // Générer les jours du calendrier
  const calendarDays = []

  // Jours vides du mois précédent
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null)
  }

  // Jours du mois courant
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day)
  }

  return (
    <Card className='p-6'>
      <div className='mb-6'>
        <div className='flex items-center justify-between mb-4'>
          <h2 className='text-xl font-semibold text-gray-900 flex items-center'>
            <CalendarIcon className='h-5 w-5 mr-2' />
            Calendrier de publication
          </h2>
          <div className='text-lg font-medium text-gray-700'>
            {MONTHS[currentMonth]} {currentYear}
          </div>
        </div>

        <div className='flex items-center space-x-6 text-sm'>
          <div className='flex items-center'>
            <div className='w-3 h-3 bg-gray-200 rounded mr-2'></div>
            <span>Brouillon</span>
          </div>
          <div className='flex items-center'>
            <div className='w-3 h-3 bg-yellow-200 rounded mr-2'></div>
            <span>Programmé</span>
          </div>
          <div className='flex items-center'>
            <div className='w-3 h-3 bg-green-200 rounded mr-2'></div>
            <span>Publié</span>
          </div>
        </div>
      </div>

      {/* En-têtes des jours */}
      <div className='grid grid-cols-7 gap-1 mb-2'>
        {DAYS.map(day => (
          <div
            key={day}
            className='p-2 text-center text-sm font-medium text-gray-500'
          >
            {day}
          </div>
        ))}
      </div>

      {/* Grille du calendrier */}
      <div className='grid grid-cols-7 gap-1'>
        {calendarDays.map((day, index) => {
          if (!day) {
            return <div key={index} className='p-2 h-24'></div>
          }

          const dateKey = `${day}-${currentMonth}-${currentYear}`
          const dayPosts = postsByDate[dateKey] || []
          const isToday =
            day === currentDate.getDate() &&
            currentMonth === currentDate.getMonth() &&
            currentYear === currentDate.getFullYear()

          return (
            <div
              key={day}
              className={`p-2 h-24 border border-gray-200 rounded cursor-pointer hover:bg-gray-50 transition-colors ${
                isToday ? 'bg-blue-50 border-blue-200' : 'bg-white'
              }`}
              onClick={() => handleDateClick(day)}
            >
              <div
                className={`text-sm font-medium mb-1 ${
                  isToday ? 'text-blue-600' : 'text-gray-900'
                }`}
              >
                {day}
              </div>

              <div className='space-y-1'>
                {dayPosts.slice(0, 2).map(post => (
                  <div
                    key={post.id}
                    className={`px-1 py-0.5 rounded text-xs truncate cursor-pointer hover:opacity-80 transition-opacity ${getStatusColor(post.status)}`}
                    onClick={e => {
                      e.stopPropagation()
                      if (onSelectEvent) {
                        onSelectEvent(post)
                      }
                    }}
                    title={post.title}
                  >
                    <div className='flex items-center space-x-1'>
                      {getStatusIcon(post.status)}
                      <span className='truncate'>{post.title}</span>
                    </div>
                  </div>
                ))}

                {dayPosts.length > 2 && (
                  <div className='text-xs text-gray-500 px-1'>
                    +{dayPosts.length - 2} autres
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Résumé des posts du mois */}
      <div className='mt-6 pt-4 border-t border-gray-200'>
        <h3 className='text-sm font-medium text-gray-900 mb-2'>
          Posts pour {MONTHS[currentMonth]} {currentYear}
        </h3>
        <div className='grid grid-cols-3 gap-4 text-sm'>
          <div className='text-center'>
            <div className='text-lg font-semibold text-gray-600'>
              {posts.filter(p => p.status === 'draft').length}
            </div>
            <div className='text-gray-500'>Brouillons</div>
          </div>
          <div className='text-center'>
            <div className='text-lg font-semibold text-yellow-600'>
              {posts.filter(p => p.status === 'scheduled').length}
            </div>
            <div className='text-gray-500'>Programmés</div>
          </div>
          <div className='text-center'>
            <div className='text-lg font-semibold text-green-600'>
              {posts.filter(p => p.status === 'published').length}
            </div>
            <div className='text-gray-500'>Publiés</div>
          </div>
        </div>
      </div>
    </Card>
  )
}
