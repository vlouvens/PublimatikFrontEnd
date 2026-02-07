'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Calendar,
  Clock,
  Globe,
  Edit,
  Trash2,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'
import { CalendarEvent } from '@/types/dashboard'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'
import { PostModal } from '@/components/dashboard/post-modal-new'

interface CalendarEventDetailsProps {
  event: CalendarEvent | null
  onClose: () => void
  onEdit: (event: CalendarEvent) => void
  onDelete: (eventId: string) => Promise<void>
}

export function CalendarEventDetails({
  event,
  onClose,
  onEdit,
  onDelete,
}: CalendarEventDetailsProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [tab, setTab] = useState('details')

  if (!event) return null

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await onDelete(event.id)
      onClose()
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  const handlePostSaved = () => {
    setIsEditing(false)
    onClose()
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return (
          <Badge className='bg-green-500'>
            <CheckCircle className='w-3 h-3 mr-1' /> Publié
          </Badge>
        )
      case 'SCHEDULED':
        return (
          <Badge className='bg-blue-500'>
            <Clock className='w-3 h-3 mr-1' /> Programmé
          </Badge>
        )
      case 'DRAFT':
        return (
          <Badge variant='outline'>
            <Edit className='w-3 h-3 mr-1' /> Brouillon
          </Badge>
        )
      case 'FAILED':
        return (
          <Badge className='bg-red-500'>
            <AlertCircle className='w-3 h-3 mr-1' /> Échec
          </Badge>
        )
      default:
        return <Badge variant='outline'>{status}</Badge>
    }
  }

  return (
    <>
      <Dialog open={!isEditing} onOpenChange={open => !open && onClose()}>
        <DialogContent className='sm:max-w-[600px]'>
          <DialogHeader>
            <DialogTitle className='text-xl font-semibold'>
              {event.title}
            </DialogTitle>
          </DialogHeader>

          <Tabs value={tab} onValueChange={setTab} className='w-full'>
            <TabsList className='grid w-full grid-cols-2'>
              <TabsTrigger value='details'>Détails</TabsTrigger>
              <TabsTrigger value='content'>Contenu</TabsTrigger>
            </TabsList>

            <TabsContent value='details' className='mt-4'>
              <div className='space-y-4'>
                <div className='flex items-center gap-2 text-gray-600'>
                  <Calendar className='w-4 h-4' />
                  <span>
                    {new Date(event.start).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <div className='flex items-center gap-2 text-gray-600'>
                  <Clock className='w-4 h-4' />
                  <span>
                    {new Date(event.start).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <span className='text-sm text-gray-500'>
                    (
                    {formatDistanceToNow(new Date(event.start), {
                      locale: fr,
                      addSuffix: true,
                    })}
                    )
                  </span>
                </div>

                <div className='flex items-center gap-2 text-gray-600'>
                  <Globe className='w-4 h-4' />
                  <div className='flex flex-wrap gap-1'>
                    {event.resource?.platform.map((platform, index) => (
                      <Badge
                        key={index}
                        variant='outline'
                        className='capitalize'
                      >
                        {platform}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className='flex items-center gap-2'>
                  <span>Statut:</span>
                  {getStatusBadge(event.resource?.status || '')}
                </div>
              </div>
            </TabsContent>

            <TabsContent value='content' className='mt-4'>
              <div className='border rounded-md p-3 bg-gray-50 min-h-[200px] max-h-[300px] overflow-y-auto'>
                <div
                  dangerouslySetInnerHTML={{
                    __html: event.resource?.content || '',
                  }}
                />
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className='mt-4'>
            <Button variant='outline' onClick={onClose}>
              Fermer
            </Button>
            <Button variant='default' onClick={handleEdit} className='gap-2'>
              <Edit className='w-4 h-4' />
              Modifier
            </Button>
            <Button
              variant='destructive'
              onClick={handleDelete}
              disabled={isDeleting}
              className='gap-2'
            >
              <Trash2 className='w-4 h-4' />
              {isDeleting ? 'Suppression...' : 'Supprimer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isEditing && (
        <PostModal
          isOpen={isEditing}
          onClose={() => setIsEditing(false)}
          onSave={handlePostSaved}
          editPostId={event.id}
        />
      )}
    </>
  )
}
