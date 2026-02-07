'use client'

import React, { useState, useEffect } from 'react'
import { Calendar, momentLocalizer, View } from 'react-big-calendar'
import moment from 'moment'
import 'moment/locale/fr'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { CalendarEvent } from '@/types/dashboard'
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

// Configure moment for French locale
moment.locale('fr')
const localizer = momentLocalizer(moment)

interface EnhancedCalendarProps {
  events: CalendarEvent[]
  onSelectSlot: (slotInfo: any) => void
  onEditEvent: (event: CalendarEvent) => void
  onDeleteEvent: (eventId: string) => Promise<void>
  isLoading?: boolean
}

export function EnhancedCalendar({
  events,
  onSelectSlot,
  onEditEvent,
  onDeleteEvent,
  isLoading,
}: EnhancedCalendarProps) {
  const [view, setView] = useState<View>('month')
  const [date, setDate] = useState(new Date())
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [displayMode, setDisplayMode] = useState<'calendar' | 'list'>(
    'calendar'
  )
  const [filterPlatform, setFilterPlatform] = useState<string | null>(null)

  // Fonction pour vérifier si une date/créneau est sélectionnable
  const isSlotSelectable = (slotInfo: any) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Début de la journée actuelle
    const slotDate = new Date(slotInfo.start)
    slotDate.setHours(0, 0, 0, 0)

    // Empêcher la sélection des dates passées
    return slotDate >= today
  }

  // Fonction de gestion de sélection de créneau avec vérification
  const handleSelectSlot = (slotInfo: any) => {
    if (isSlotSelectable(slotInfo)) {
      onSelectSlot(slotInfo)
    }
  }

  // Get unique platforms from events
  const platforms = Array.from(
    new Set(events.flatMap(event => event.resource?.platform || []))
  )

  // Filter events based on platform
  const filteredEvents = filterPlatform
    ? events.filter(event => event.resource?.platform.includes(filterPlatform))
    : events

  // Event style avec couleurs améliorées selon le statut
  const eventStyleGetter = (event: CalendarEvent) => {
    let backgroundColor = '#6b7280' // gris par défaut
    let borderColor = '#6b7280'

    // Couleurs selon le statut
    switch (event.resource?.status?.toLowerCase()) {
      case 'published':
      case 'publié':
      case 'publie':
        backgroundColor = '#10b981' // vert - publié
        borderColor = '#059669'
        break
      case 'scheduled':
      case 'programmé':
      case 'programme':
        backgroundColor = '#3b82f6' // bleu - programmé
        borderColor = '#2563eb'
        break
      case 'draft':
      case 'brouillon':
        backgroundColor = '#f59e0b' // orange - brouillon
        borderColor = '#d97706'
        break
      case 'failed':
      case 'échec':
      case 'erreur':
        backgroundColor = '#ef4444' // rouge - échec
        borderColor = '#dc2626'
        break
      default:
        backgroundColor = '#6b7280' // gris - statut inconnu
        borderColor = '#4b5563'
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.9,
        color: 'white',
        border: `2px solid ${borderColor}`,
        display: 'block',
        fontSize: '12px',
        padding: '2px 4px',
        fontWeight: '500',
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
                            <Clock className='w-3 h-3' />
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
    <TooltipProvider>
    <div className='h-[700px] flex flex-col'>
      {/* Légende des couleurs selon le statut */}
      <div className='mb-4 p-3 bg-gray-50 rounded-lg border'>
        <div className='text-sm font-medium text-gray-700 mb-2'>
          Légende des statuts :
        </div>
        <div className='flex flex-wrap gap-3 text-xs'>
          <div className='flex items-center gap-2'>
            <div className='w-4 h-4 bg-green-500 rounded border-2 border-green-600'></div>
            <span>Publié</span>
          </div>
          <div className='flex items-center gap-2'>
            <div className='w-4 h-4 bg-blue-500 rounded border-2 border-blue-600'></div>
            <span>Programmé</span>
          </div>
          <div className='flex items-center gap-2'>
            <div className='w-4 h-4 bg-yellow-500 rounded border-2 border-yellow-600'></div>
            <span>Brouillon</span>
          </div>
          <div className='flex items-center gap-2'>
            <div className='w-4 h-4 bg-red-500 rounded border-2 border-red-600'></div>
            <span>Échec</span>
          </div>
          <div className='flex items-center gap-2'>
            <div className='w-4 h-4 bg-gray-500 rounded border-2 border-gray-600'></div>
            <span>Autre</span>
          </div>
        </div>
      </div>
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
                .rbc-time-view {
                  border: 1px solid #e5e7eb;
                  border-radius: 0.5rem;
                  overflow: hidden;
                }
                .rbc-time-header {
                  background: #f9fafb;
                  border-bottom: 1px solid #e5e7eb;
                }
                .rbc-timeslot-group {
                  border-bottom: 1px solid #e5e7eb;
                }
                .rbc-day-slot .rbc-time-slot {
                  border-top: 1px solid #f3f4f6;
                }
                .rbc-header.rbc-today {
                  color: #3b82f6;
                  font-weight: 600;
                }
                .rbc-day-slot .rbc-events-container {
                  margin-right: 0;
                }
              `}</style>

              <Calendar
                localizer={localizer}
                events={filteredEvents}
                startAccessor='start'
                endAccessor='end'
                titleAccessor='title'
                onSelectEvent={handleSelectEvent}
                onSelectSlot={handleSelectSlot}
                eventPropGetter={eventStyleGetter}
                components={{
                  event: EventComponent,
                  toolbar: CustomToolbar,
                }}
                messages={messages}
                view={view}
                onView={setView}
                date={date}
                onNavigate={setDate}
                popup
                selectable
                showMultiDayTimes
                step={60}
                timeslots={1}
                style={{ height: '100%' }}
              />
            </div>
          ) : (
            <div className='h-full'>
              <CustomToolbar
                date={date}
                onNavigate={(action: string) => {
                  if (action === 'PREV') {
                    setDate(moment(date).subtract(1, 'month').toDate())
                  } else if (action === 'NEXT') {
                    setDate(moment(date).add(1, 'month').toDate())
                  } else if (action === 'TODAY') {
                    setDate(new Date())
                  }
                }}
              />
              {renderListView()}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Event details modal */}
      <CalendarEventDetails
        event={selectedEvent}
        onClose={handleCloseEventDetails}
        onEdit={onEditEvent}
        onDelete={onDeleteEvent}
      />
    </div>
    </TooltipProvider>
  )
}

// Import manquant de l'icône Clock
const Clock = ({ className }: { className?: string }) => {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      className={className}
    >
      <circle cx='12' cy='12' r='10' />
      <polyline points='12 6 12 12 16 14' />
    </svg>
  )
}
