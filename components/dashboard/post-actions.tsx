'use client'

import React, { useState } from 'react'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { usePostsApi } from '@/hooks/usePostsApi'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { 
  Play, 
  Clock, 
  Edit, 
  Trash2, 
  Copy, 
  MoreHorizontal,
  Loader2,
  AlertCircle,
  CheckCircle,
  Calendar
} from 'lucide-react'
import { PostDto, PostState, SUPPORTED_PLATFORMS } from '@/types/posts'
import { CreatePostPopup } from './create-post-popup'

interface PostActionsProps {
  post: PostDto
  onUpdate?: (updatedPost: PostDto) => void
  onDelete?: (postId: string) => void
  className?: string
}

export function PostActions({ post, onUpdate, onDelete, className }: PostActionsProps) {
  const { t } = useGlobalLocale()
  const { toast } = useToast()
  const { 
    publishPost, 
    schedulePost, 
    duplicatePost, 
    deletePost, 
    loading 
  } = usePostsApi({ autoLoad: false })

  // États locaux
  const [showScheduleDialog, setShowScheduleDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [scheduleData, setScheduleData] = useState({
    scheduledFor: '',
    targetPlatforms: post.platforms
  })

  // Actions rapides
  const handlePublishNow = async () => {
    try {
      const success = await publishPost(post.id)
      if (success) {
        toast({
          title: t('posts.success.published', 'Post publié !'),
          description: t('posts.success.published_description', 'Votre post a été publié avec succès'),
        })
        onUpdate?.(post)
      }
    } catch (error: any) {
      toast({
        title: t('posts.error.publish_failed', 'Erreur de publication'),
        description: error.message || t('posts.error.unknown', 'Une erreur inattendue s\'est produite'),
        variant: 'destructive'
      })
    }
  }

  const handleSchedule = async () => {
    if (!scheduleData.scheduledFor) {
      toast({
        title: t('posts.validation.title', 'Erreur de validation'),
        description: t('posts.validation.date_required', 'Veuillez sélectionner une date'),
        variant: 'destructive'
      })
      return
    }

    try {
      const scheduledPost = await schedulePost(post.id, {
        scheduledFor: scheduleData.scheduledFor,
        targetPlatforms: scheduleData.targetPlatforms
      })
      
      if (scheduledPost) {
        toast({
          title: t('posts.success.scheduled', 'Post programmé !'),
          description: t('posts.success.scheduled_description', 'Votre post a été programmé avec succès'),
        })
        onUpdate?.(scheduledPost)
        setShowScheduleDialog(false)
      }
    } catch (error: any) {
      toast({
        title: t('posts.error.schedule_failed', 'Erreur de programmation'),
        description: error.message || t('posts.error.unknown', 'Une erreur inattendue s\'est produite'),
        variant: 'destructive'
      })
    }
  }

  const handleDuplicate = async () => {
    try {
      const duplicatedPost = await duplicatePost(post.id, {
        newTitle: post.title ? `${post.title} (Copie)` : undefined,
        preserveScheduling: false
      })
      
      if (duplicatedPost) {
        toast({
          title: t('posts.success.duplicated', 'Post dupliqué !'),
          description: t('posts.success.duplicated_description', 'Votre post a été dupliqué avec succès'),
        })
        // Le post dupliqué sera ajouté à la liste via le hook
      }
    } catch (error: any) {
      toast({
        title: t('posts.error.duplicate_failed', 'Erreur de duplication'),
        description: error.message || t('posts.error.unknown', 'Une erreur inattendue s\'est produite'),
        variant: 'destructive'
      })
    }
  }

  const handleDelete = async () => {
    try {
      const success = await deletePost(post.id)
      if (success) {
        toast({
          title: t('posts.success.deleted', 'Post supprimé !'),
          description: t('posts.success.deleted_description', 'Votre post a été supprimé avec succès'),
        })
        onDelete?.(post.id)
        setShowDeleteDialog(false)
      }
    } catch (error: any) {
      toast({
        title: t('posts.error.delete_failed', 'Erreur de suppression'),
        description: error.message || t('posts.error.unknown', 'Une erreur inattendue s\'est produite'),
        variant: 'destructive'
      })
    }
  }

  // Rendu des actions selon le statut
  const renderActions = () => {
    switch (post.state) {
      case 'Draft':
        return (
          <>
            <Button
              size="sm"
              onClick={handlePublishNow}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              <Play className="h-4 w-4 mr-1" />
              {t('posts.actions.publish_now', 'Publier')}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowScheduleDialog(true)}
              disabled={loading}
            >
              <Clock className="h-4 w-4 mr-1" />
              {t('posts.actions.schedule', 'Programmer')}
            </Button>
          </>
        )
      
      case 'Scheduled':
        return (
          <Button
            size="sm"
            onClick={handlePublishNow}
            disabled={loading}
            className="bg-green-600 hover:bg-green-700"
          >
            <Play className="h-4 w-4 mr-1" />
            {t('posts.actions.publish_now', 'Publier')}
          </Button>
        )
      
      case 'Published':
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            {t('posts.status.published', 'Publié')}
          </Badge>
        )
      
      case 'Failed':
        return (
          <>
            <Button
              size="sm"
              onClick={handlePublishNow}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              <Play className="h-4 w-4 mr-1" />
              {t('posts.actions.retry', 'Réessayer')}
            </Button>
          </>
        )
      
      default:
        return null
    }
  }

  return (
    <div className={className}>
      {/* Actions principales */}
      <div className="flex items-center gap-2 mb-3">
        {renderActions()}
        
        {/* Actions communes */}
        <Button
          size="sm"
          variant="outline"
          onClick={handleDuplicate}
          disabled={loading}
        >
          <Copy className="h-4 w-4 mr-1" />
          {t('posts.actions.duplicate', 'Dupliquer')}
        </Button>
        
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowCreateDialog(true)}
          disabled={loading}
        >
          <Edit className="h-4 w-4 mr-1" />
          {t('posts.actions.edit', 'Modifier')}
        </Button>
        
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowDeleteDialog(true)}
          disabled={loading}
          className="text-red-600 hover:text-red-700"
        >
          <Trash2 className="h-4 w-4 mr-1" />
          {t('posts.actions.delete', 'Supprimer')}
        </Button>
      </div>

      {/* Informations du post */}
      <Card className="bg-gray-50">
        <CardContent className="p-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div>
              <div className="text-gray-500 font-medium">{t('posts.info.status', 'Statut')}</div>
              <div className="font-semibold">{post.state}</div>
            </div>
            <div>
              <div className="text-gray-500 font-medium">{t('posts.info.platforms', 'Plateformes')}</div>
              <div className="flex flex-wrap gap-1">
                {post.platforms.map(platform => (
                  <Badge key={platform} variant="outline" className="text-xs">
                    {platform}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <div className="text-gray-500 font-medium">{t('posts.info.priority', 'Priorité')}</div>
              <div className="font-semibold">{post.priority}/5</div>
            </div>
            <div>
              <div className="text-gray-500 font-medium">{t('posts.info.created', 'Créé le')}</div>
              <div className="font-semibold">
                {new Date(post.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dialog de programmation */}
      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              {t('posts.schedule.title', 'Programmer le post')}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="scheduledFor">
                {t('posts.schedule.date', 'Date et heure de publication')} *
              </Label>
              <Input
                id="scheduledFor"
                type="datetime-local"
                value={scheduleData.scheduledFor}
                onChange={(e) => setScheduleData(prev => ({ ...prev, scheduledFor: e.target.value }))}
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>
            
            <div>
              <Label htmlFor="targetPlatforms">
                {t('posts.schedule.platforms', 'Plateformes cibles')}
              </Label>
              <Select
                value={scheduleData.targetPlatforms.join(',')}
                onValueChange={(value) => setScheduleData(prev => ({ 
                  ...prev, 
                  targetPlatforms: value ? value.split(',') : post.platforms 
                }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('posts.schedule.select_platforms', 'Sélectionner les plateformes')} />
                </SelectTrigger>
                <SelectContent>
                  {SUPPORTED_PLATFORMS.map(platform => (
                    <SelectItem key={platform} value={platform}>
                      {platform}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScheduleDialog(false)}>
              {t('common.cancel', 'Annuler')}
            </Button>
            <Button onClick={handleSchedule} disabled={!scheduleData.scheduledFor || loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  {t('common.scheduling', 'Programmation...')}
                </>
              ) : (
                <>
                  <Clock className="h-4 w-4 mr-2" />
                  {t('posts.schedule.button', 'Programmer')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmation de suppression */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              {t('posts.delete.title', 'Confirmer la suppression')}
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <p className="text-gray-700">
              {t('posts.delete.confirmation', 'Êtes-vous sûr de vouloir supprimer ce post ?')}
            </p>
            <p className="text-sm text-gray-500 mt-2">
              {t('posts.delete.warning', 'Cette action est irréversible.')}
            </p>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              {t('common.cancel', 'Annuler')}
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  {t('common.deleting', 'Suppression...')}
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t('posts.delete.button', 'Supprimer')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de création/modification */}
      <CreatePostPopup
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onSuccess={(updatedPost) => {
          onUpdate?.(updatedPost)
          setShowCreateDialog(false)
        }}
        initialData={{
          content: post.content,
          title: post.title,
          platforms: post.platforms,
          tags: post.tags,
          priority: post.priority,
          requiresApproval: post.requiresApproval
        }}
      />
    </div>
  )
}
