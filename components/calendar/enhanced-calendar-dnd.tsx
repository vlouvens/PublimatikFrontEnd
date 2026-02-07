'use client'

import React, { useState, useEffect } from 'react'
import { Calendar, momentLocalizer, View } from 'react-big-calendar'
import withDragAndDrop from 'react-big-calendar/lib/addons/dragAndDrop'
import moment from 'moment'
import 'moment/locale/fr'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css'
import { CalendarEvent, Post } from '@/types/dashboard'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  LayoutGrid,
  List,
  Filter,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { CalendarEventDetails } from './calendar-event-details'
import { useToast } from '@/components/ui/use-toast'

// Configure moment for French locale
moment.locale('fr')
const localizer = momentLocalizer(moment)

// Créer une version de Calendar avec la fonctionnalité de glisser-déposer
const DragAndDropCalendar = withDragAndDrop(Calendar)

interface EnhancedCalendarProps {
  events: CalendarEvent[]
  onSelectSlot: (slotInfo: any) => void
  onEditEvent: (event: CalendarEvent) => void
  onDeleteEvent: (eventId: string) => Promise<void>
  onEventDrop?: (event: CalendarEvent, start: Date, end: Date) => Promise<void>
  isLoading?: boolean
}

export function EnhancedCalendarWithDnD({
  events,
  onSelectSlot,
  onEditEvent,
  onDeleteEvent,
  onEventDrop,
  isLoading,
}: EnhancedCalendarProps) {
  const [view, setView] = useState<View>('month')
  const [date, setDate] = useState(new Date())
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [displayMode, setDisplayMode] = useState<'calendar' | 'list'>(
    'calendar'
  )
  const [filterPlatform, setFilterPlatform] = useState<string | null>(null)
  const { toast } = useToast()

  // Get unique platforms from events
  const platforms = Array.from(
    new Set(events.flatMap(event => event.resource?.platform || []))
  )

  // Filter events based on platform
  const filteredEvents = filterPlatform
    ? events.filter(event => event.resource?.platform.includes(filterPlatform))
    : events

  // Event style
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

  // Handle event click
  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedEvent(event)
  }

  // Close event details modal
  const handleCloseEventDetails = () => {
    setSelectedEvent(null)
  }

  // Gestionnaire de glisser-déposer
  const moveEvent = async ({ event, start, end }: any) => {
    if (!onEventDrop) return

    try {
      await onEventDrop(event, start, end)

      toast({
        title: 'Événement déplacé',
        description: 'La date de publication a été mise à jour',
        variant: 'default',
      })
    } catch (error) {
      console.error("Erreur lors du déplacement de l'événement:", error)
      toast({
        title: 'Erreur',
        description: "Impossible de déplacer l'événement",
        variant: 'destructive',
      })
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

  // Timeline view for list mode
  const renderListView = () => {
    // Group events by date
    const eventsByDate = filteredEvents.reduce(
      (acc, event) => {
        const dateKey = moment(event.start).format('YYYY-MM-DD')
        if (!acc[dateKey]) {
          acc[dateKey] = []
        }
        acc[dateKey].push(event)
        return acc
      },
      {} as Record<string, CalendarEvent[]>
    )

    // Sort dates
    const sortedDates = Object.keys(eventsByDate).sort(
      (a, b) => moment(a).valueOf() - moment(b).valueOf()
    )

    return (
      <div className='space-y-8 py-4'>
        {sortedDates.map(dateKey => (
          <div key={dateKey} className='space-y-2'>
            <h3 className='text-lg font-medium flex items-center gap-2'>
              <CalendarIcon className='w-5 h-5 text-blue-500' />
              {moment(dateKey).format('dddd D MMMM YYYY')}
              <Badge variant='outline' className='ml-2'>
                {eventsByDate[dateKey].length} publication
                {eventsByDate[dateKey].length > 1 ? 's' : ''}
              </Badge>
            </h3>

            <div className='space-y-2 pl-7'>
              {eventsByDate[dateKey]
                .sort(
                  (a, b) =>
                    moment(a.start).valueOf() - moment(b.start).valueOf()
                )
                .map(event => (
                  <Card
                    key={event.id}
                    className='hover:shadow-md transition-shadow cursor-pointer'
                    onClick={() => handleSelectEvent(event)}
                  >
                    <CardContent className='p-3'>
                      <div className='flex items-center justify-between'>
                        <div className='flex-1'>
                          <div className='font-medium'>{event.title}</div>
                          <div className='text-sm text-gray-500 flex items-center gap-2 mt-1'>
                            <CalendarIcon className='w-3 h-3' />
                            {moment(event.start).format('HH:mm')}

                            {event.resource?.platform &&
                              Array.isArray(event.resource.platform) &&
                              event.resource.platform.length > 0 && (
                                <div className='flex items-center gap-1'>
                                  {event.resource.platform.map(
                                    (platform, index) => (
                                      <Badge
                                        key={index}
                                        variant='outline'
                                        className='text-xs capitalize'
                                      >
                                        {platform}
                                      </Badge>
                                    )
                                  )}
                                </div>
                              )}
                          </div>
                        </div>

                        <div>
                          <Badge
                            className={`text-xs ${
                              event.resource?.status === 'PUBLISHED'
                                ? 'bg-green-500'
                                : event.resource?.status === 'SCHEDULED'
                                  ? 'bg-blue-500'
                                  : event.resource?.status === 'FAILED'
                                    ? 'bg-red-500'
                                    : 'bg-gray-500'
                            }`}
                          >
                            {event.resource?.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>
        ))}

        {sortedDates.length === 0 && (
          <div className='text-center py-8 text-gray-500'>
            Aucune publication planifiée pour cette période
          </div>
        )}
      </div>
    )
  }

  // Custom toolbar component
  const CustomToolbar = (toolbar: any) => {
    const goToBack = () => {
      toolbar.onNavigate('PREV')
    }

    const goToNext = () => {
      toolbar.onNavigate('NEXT')
    }

    const goToToday = () => {
      toolbar.onNavigate('TODAY')
    }

    return (
      <div className='flex flex-col sm:flex-row justify-between items-center mb-4'>
        <div className='flex items-center gap-2 mb-2 sm:mb-0'>
          <Button variant='outline' size='sm' onClick={goToBack}>
            <ChevronLeft className='w-4 h-4' />
          </Button>

          <Button variant='outline' size='sm' onClick={goToToday}>
            Aujourd'hui
          </Button>

          <Button variant='outline' size='sm' onClick={goToNext}>
            <ChevronRight className='w-4 h-4' />
          </Button>

          <span className='text-lg font-medium'>
            {moment(toolbar.date).format(
              view === 'month'
                ? 'MMMM YYYY'
                : view === 'week'
                  ? '[Semaine du] D MMMM YYYY'
                  : 'D MMMM YYYY'
            )}
          </span>
        </div>

        <div className='flex items-center gap-2'>
          <TooltipProvider>
            <div className='flex bg-gray-100 rounded-lg p-1'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size='sm'
                    variant={displayMode === 'calendar' ? 'default' : 'ghost'}
                    className='h-8 w-8 p-0'
                    onClick={() => setDisplayMode('calendar')}
                  >
                    <LayoutGrid className='h-4 w-4' />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Vue calendrier</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size='sm'
                    variant={displayMode === 'list' ? 'default' : 'ghost'}
                    className='h-8 w-8 p-0'
                    onClick={() => setDisplayMode('list')}
                  >
                    <List className='h-4 w-4' />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Vue liste</TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>

          {displayMode === 'calendar' && (
            <div className='flex bg-gray-100 rounded-lg p-1'>
              {['month', 'week', 'day'].map(v => (
                <Button
                  key={v}
                  size='sm'
                  variant={view === v ? 'default' : 'ghost'}
                  className='text-xs'
                  onClick={() => setView(v as View)}
                >
                  {v === 'month' ? 'Mois' : v === 'week' ? 'Semaine' : 'Jour'}
                </Button>
              ))}
            </div>
          )}

          {platforms.length > 0 && (
            <div className='relative'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size='sm'
                    variant='outline'
                    className={`${filterPlatform ? 'border-blue-500 text-blue-500' : ''}`}
                  >
                    <Filter className='h-4 w-4 mr-1' />
                    {filterPlatform || 'Filtrer'}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <div className='space-y-1'>
                    <div
                      className={`px-2 py-1 text-sm rounded cursor-pointer hover:bg-gray-100 ${!filterPlatform ? 'bg-blue-50 text-blue-600' : ''}`}
                      onClick={() => setFilterPlatform(null)}
                    >
                      Tous
                    </div>
                    {platforms.map(platform => (
                      <div
                        key={platform}
                        className={`px-2 py-1 text-sm rounded cursor-pointer hover:bg-gray-100 ${filterPlatform === platform ? 'bg-blue-50 text-blue-600' : ''}`}
                        onClick={() => setFilterPlatform(platform)}
                      >
                        {platform}
                      </div>
                    ))}
                  </div>
                </TooltipContent>
              </Tooltip>
            </div>
          )}

          <Button size='sm' onClick={() => onSelectSlot({ start: new Date() })}>
            <Plus className='h-4 w-4 mr-1' />
            Ajouter
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className='h-[600px] flex flex-col'>
      <AnimatePresence mode='wait'>
        <motion.div
          key={displayMode}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className='flex-1'
        >
          {displayMode === 'calendar' ? (
            <div className='h-full'>
              <style jsx global>{`
                .rbc-calendar {
                  font-family: inherit;
                }
                .rbc-btn-group {
                  display: none;
                }
                .rbc-toolbar-label {
                  display: none;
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
                  background-color: #eff6ff;
                }
                .rbc-day-bg + .rbc-day-bg {
                  border-left: 1px solid #e5e7eb;
                }
                .rbc-month-row + .rbc-month-row {
                  border-top: 1px solid #e5e7eb;
                }
                .rbc-event {
                  border-radius: 4px;
                  padding: 2px 4px;
                }
                .rbc-event-content {
                  font-size: 0.75rem;
                }
              `}</style>

              <DragAndDropCalendar
                localizer={localizer}
                events={filteredEvents}
                views={['month', 'week', 'day']}
                view={view}
                date={date}
                onNavigate={date => setDate(date)}
                onView={(view: View) => setView(view)}
                startAccessor={(event: any) => event.start}
                endAccessor={(event: any) => event.end || event.start}
                eventPropGetter={eventStyleGetter as any}
                components={{
                  toolbar: CustomToolbar,
                  event: EventComponent as any,
                }}
                onSelectEvent={(event: any) =>
                  handleSelectEvent(event as CalendarEvent)
                }
                onSelectSlot={onSelectSlot}
                selectable
                messages={messages}
                popup
                onEventDrop={moveEvent}
              />
            </div>
          ) : (
            renderListView()
          )}
        </motion.div>
      </AnimatePresence>

      <CalendarEventDetails
        event={selectedEvent}
        onClose={handleCloseEventDetails}
        onEdit={onEditEvent}
        onDelete={onDeleteEvent}
      />
    </div>
  )
}
