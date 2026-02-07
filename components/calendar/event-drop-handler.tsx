'use client'

import React, { useState } from 'react'
import { CalendarEvent } from '@/types/dashboard'
import { useToast } from '@/components/ui/use-toast'

interface EventDropHandlerProps {
  children: React.ReactNode
  onEventDrop: (event: CalendarEvent, start: Date, end: Date) => Promise<void>
}

export function EventDropHandler({
  children,
  onEventDrop,
}: EventDropHandlerProps) {
  const [isUpdating, setIsUpdating] = useState(false)

  // Wrapper function pour gérer les mises à jour des événements
  const handleEventDrop = async (
    event: CalendarEvent,
    start: Date,
    end: Date
  ) => {
    const { toast } = useToast()
    if (isUpdating) return

    setIsUpdating(true)
    try {
      await onEventDrop(event, start, end)

      toast({
        title: 'Publication mise à jour',
        description: 'La date de publication a été modifiée avec succès',
        variant: 'default',
      })
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la date:', error)
      toast({
        title: 'Erreur',
        description: 'Impossible de mettre à jour la date de publication',
        variant: 'destructive',
      })
    } finally {
      setIsUpdating(false)
    }
  }

  // Cloner l'enfant (le calendrier) et passer les props
  return React.Children.map(children, child => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, {
        ...child.props,
        onEventDrop: handleEventDrop,
      } as any)
    }
    return child
  })
}
