'use client'

import React from 'react'
import { Calendar, momentLocalizer, View } from 'react-big-calendar'
import withDragAndDrop from 'react-big-calendar/lib/addons/dragAndDrop'
import moment from 'moment'
import 'moment/locale/fr'
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css'
import { CalendarEvent } from '@/types/dashboard'
import { useToast } from '@/components/ui/use-toast'

// Configurer le locale français
moment.locale('fr')
const localizer = momentLocalizer(moment)

// Créer une version de Calendar avec la fonctionnalité de glisser-déposer
const DragAndDropCalendar = withDragAndDrop(Calendar)

interface DraggableCalendarProps {
  events: CalendarEvent[]
  onEventDrop: (event: CalendarEvent, start: Date, end: Date) => Promise<void>
  onSelectSlot: (slotInfo: any) => void
  onSelectEvent: (event: CalendarEvent) => void
  eventStyleGetter: (event: CalendarEvent) => { style: React.CSSProperties }
  EventComponent: React.ComponentType<{ event: CalendarEvent }>
  view: View
  date: Date
  messages: Record<string, any>
  components: Record<string, any>
}

export function DraggableCalendar({
  events,
  onEventDrop,
  onSelectSlot,
  onSelectEvent,
  eventStyleGetter,
  EventComponent,
  view,
  date,
  messages,
  components,
}: DraggableCalendarProps) {
  const { toast } = useToast()

  // Gestionnaire de glisser-déposer
  const moveEvent = async (args: any) => {
    const { event, start, end } = args
    try {
      // Appeler la fonction callback fournie par le parent
      await onEventDrop(event as CalendarEvent, start, end)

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

  // Rendre le calendrier avec la fonctionnalité de glisser-déposer
  return (
    <DragAndDropCalendar
      localizer={localizer}
      events={events}
      startAccessor={(event: any) => event.start}
      endAccessor={(event: any) => event.end || event.start}
      style={{ height: '100%' }}
      selectable
      onSelectSlot={onSelectSlot}
      onSelectEvent={(event: any) => onSelectEvent(event as CalendarEvent)}
      eventPropGetter={(event: any) => eventStyleGetter(event as CalendarEvent)}
      components={{
        ...components,
        event: EventComponent as any,
      }}
      views={['month', 'week', 'day']}
      view={view}
      date={date}
      messages={messages}
      onEventDrop={moveEvent}
    />
  )
}
