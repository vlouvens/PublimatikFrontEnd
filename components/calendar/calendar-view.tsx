'use client'

import { useState, useMemo } from 'react'
import { Calendar, momentLocalizer, View } from 'react-big-calendar'
import moment from 'moment'
import 'moment/locale/fr'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { CalendarEvent } from '@/types/dashboard'

// Configure moment for French locale
moment.locale('fr')
const localizer = momentLocalizer(moment)

interface CalendarViewProps {
  events: CalendarEvent[]
  onEventClick?: (event: CalendarEvent) => void
  onSlotSelect?: (slotInfo: any) => void
  isLoading?: boolean
}

export function CalendarView({
  events,
  onEventClick,
  onSlotSelect,
  isLoading,
}: CalendarViewProps) {
  const [view, setView] = useState<View>('month')
  const [date, setDate] = useState(new Date())

  const handleViewChange = (view: View) => {
    setView(view)
  }

  // Custom event style getter
  const eventStyleGetter = (event: CalendarEvent) => {
    let backgroundColor = '#3174ad'

    if (event.resource?.status === 'PUBLISHED') {
      backgroundColor = '#10b981' // green
    } else if (event.resource?.status === 'SCHEDULED') {
      backgroundColor = '#3b82f6' // blue
    } else if (event.resource?.status === 'DRAFT') {
      backgroundColor = '#6b7280' // gray
    } else if (event.resource?.status === 'FAILED') {
      backgroundColor = '#ef4444' // red
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block',
        fontSize: '12px',
        padding: '2px 4px',
      },
    }
  }

  // Custom event component
  const EventComponent = ({ event }: { event: CalendarEvent }) => (
    <div className='text-xs'>
      <div className='font-medium truncate'>{event.title}</div>
      {event.resource?.platform && event.resource.platform.length > 0 && (
        <div className='text-xs opacity-90 truncate'>
          {event.resource.platform.join(', ')}
        </div>
      )}
    </div>
  )

  // Handle event selection
  const handleSelectEvent = (event: CalendarEvent) => {
    if (onEventClick) {
      onEventClick(event)
    }
  }

  // Custom messages in French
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
    noEventsInRange: 'Aucun événement dans cette période',
    showMore: (total: number) => `+ ${total} de plus`,
  }

  if (isLoading) {
    return (
      <div className='h-96 flex items-center justify-center'>
        <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600'></div>
      </div>
    )
  }

  return (
    <div className='h-96'>
      <style jsx global>{`
        .rbc-calendar {
          font-family: inherit;
        }
        .rbc-btn-group button {
          background: white;
          border: 1px solid #d1d5db;
          color: #374151;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
        }
        .rbc-btn-group button:hover {
          background: #f9fafb;
        }
        .rbc-btn-group button.rbc-active {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
        }
        .rbc-toolbar {
          margin-bottom: 1rem;
        }
        .rbc-toolbar button {
          background: white;
          border: 1px solid #d1d5db;
          color: #374151;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          border-radius: 0.375rem;
          margin: 0 0.125rem;
        }
        .rbc-toolbar button:hover {
          background: #f9fafb;
        }
        .rbc-toolbar button:focus {
          outline: none;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        .rbc-toolbar .rbc-toolbar-label {
          font-weight: 600;
          font-size: 1.125rem;
          color: #111827;
          margin: 0 1rem;
        }
        .rbc-month-view {
          border: 1px solid #e5e7eb;
          border-radius: 0.5rem;
          overflow: hidden;
        }
        .rbc-header {
          background: #f9fafb;
          border-bottom: 1px solid #e5e7eb;
          padding: 0.75rem 0.5rem;
          font-weight: 600;
          color: #374151;
        }
        .rbc-date-cell {
          text-align: right;
          padding: 0.25rem 0.5rem;
          font-size: 0.875rem;
        }
        .rbc-off-range-bg {
          background: #f9fafb;
        }
        .rbc-today {
          background: #eff6ff;
        }
        .rbc-current {
          color: #3b82f6;
          font-weight: 600;
        }
        .rbc-event {
          border-radius: 0.25rem;
          border: none;
          padding: 0.125rem 0.25rem;
          margin: 0.125rem 0;
          font-size: 0.75rem;
          cursor: pointer;
        }
        .rbc-event:focus {
          outline: none;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.5);
        }
        .rbc-event-content {
          color: white;
        }
        .rbc-show-more {
          background: #f3f4f6;
          color: #374151;
          border: none;
          padding: 0.125rem 0.25rem;
          font-size: 0.75rem;
          cursor: pointer;
          border-radius: 0.25rem;
        }
        .rbc-show-more:hover {
          background: #e5e7eb;
        }
      `}</style>

      <Calendar
        localizer={localizer}
        events={events}
        startAccessor='start'
        endAccessor='end'
        titleAccessor='title'
        style={{ height: '100%' }}
        onSelectEvent={handleSelectEvent}
        onSelectSlot={onSlotSelect}
        eventPropGetter={eventStyleGetter}
        components={{
          event: EventComponent,
        }}
        messages={messages}
        view={view}
        onView={handleViewChange}
        date={date}
        onNavigate={setDate}
        popup
        showMultiDayTimes
        step={60}
        timeslots={1}
        selectable
      />
    </div>
  )
}
