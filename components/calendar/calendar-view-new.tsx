'use client'

import { useMemo } from 'react'
import { Calendar, momentLocalizer } from 'react-big-calendar'
import moment from 'moment'
import 'moment/locale/fr'
import { usePosts } from '@/hooks/useApi'
import { Card } from '@/components/ui/card'
import type { Post } from '@/hooks/useApi'

// Configuration de moment en français
moment.locale('fr')
const localizer = momentLocalizer(moment)

interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  resource: Post
  status: 'draft' | 'scheduled' | 'published'
}

const messages = {
  allDay: 'Toute la journée',
  previous: 'Précédent',
  next: 'Suivant',
  today: "Aujourd'hui",
  month: 'Mois',
  week: 'Semaine',
  day: 'Jour',
  agenda: 'Agenda',
  date: 'Date',
  time: 'Heure',
  event: 'Événement',
  noEventsInRange: 'Aucun événement dans cette période.',
  showMore: (total: number) => `+ ${total} de plus`,
}

interface CalendarViewProps {
  onSelectEvent?: (post: Post) => void
  onSelectSlot?: (date: Date) => void
}

export function CalendarView({
  onSelectEvent,
  onSelectSlot,
}: CalendarViewProps) {
  const { data: posts = [], isLoading, error } = usePosts()

  const events: CalendarEvent[] = useMemo(() => {
    return posts.map(post => {
      const startDate = new Date(post.scheduledDate)
      const endDate = new Date(startDate.getTime() + 60 * 60 * 1000) // 1 heure par défaut

      return {
        id: post.id,
        title: post.title,
        start: startDate,
        end: endDate,
        resource: post,
        status: post.status,
      }
    })
  }, [posts])

  const eventStyleGetter = (event: CalendarEvent) => {
    let backgroundColor = '#3174ad'
    let color = 'white'

    switch (event.status) {
      case 'draft':
        backgroundColor = '#6b7280' // gray-500
        break
      case 'scheduled':
        backgroundColor = '#f59e0b' // amber-500
        break
      case 'published':
        backgroundColor = '#10b981' // emerald-500
        break
    }

    return {
      style: {
        backgroundColor,
        color,
        border: 'none',
        borderRadius: '4px',
        fontSize: '12px',
      },
    }
  }

  const handleSelectEvent = (event: CalendarEvent) => {
    if (onSelectEvent) {
      onSelectEvent(event.resource)
    }
  }

  const handleSelectSlot = ({ start }: { start: Date }) => {
    if (onSelectSlot) {
      onSelectSlot(start)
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

  return (
    <Card className='p-6'>
      <div className='mb-6'>
        <h2 className='text-xl font-semibold text-gray-900 mb-2'>
          Calendrier de publication
        </h2>
        <div className='flex items-center space-x-6 text-sm'>
          <div className='flex items-center'>
            <div className='w-3 h-3 bg-gray-500 rounded mr-2'></div>
            <span>Brouillon</span>
          </div>
          <div className='flex items-center'>
            <div className='w-3 h-3 bg-amber-500 rounded mr-2'></div>
            <span>Programmé</span>
          </div>
          <div className='flex items-center'>
            <div className='w-3 h-3 bg-emerald-500 rounded mr-2'></div>
            <span>Publié</span>
          </div>
        </div>
      </div>

      <div style={{ height: '600px' }}>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor='start'
          endAccessor='end'
          titleAccessor='title'
          messages={messages}
          eventPropGetter={eventStyleGetter}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          selectable
          popup
          views={['month', 'week', 'day', 'agenda']}
          defaultView='month'
          culture='fr'
          formats={{
            monthHeaderFormat: 'MMMM YYYY',
            dayHeaderFormat: 'dddd DD MMMM',
            dayRangeHeaderFormat: ({ start, end }, culture, localizer) =>
              `${localizer?.format(start, 'DD MMMM', culture)} - ${localizer?.format(end, 'DD MMMM YYYY', culture)}`,
            agendaDateFormat: 'dddd DD MMMM',
            agendaTimeFormat: 'HH:mm',
            agendaTimeRangeFormat: ({ start, end }, culture, localizer) =>
              `${localizer?.format(start, 'HH:mm', culture)} - ${localizer?.format(end, 'HH:mm', culture)}`,
          }}
          components={{
            event: ({ event }: { event: CalendarEvent }) => (
              <div className='p-1'>
                <div className='font-medium text-xs truncate'>
                  {event.title}
                </div>
                <div className='text-xs opacity-75'>
                  {event.resource.channel}
                </div>
              </div>
            ),
          }}
        />
      </div>
    </Card>
  )
}
