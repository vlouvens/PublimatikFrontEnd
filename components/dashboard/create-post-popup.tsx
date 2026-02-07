'use client'

import React, { useState, useEffect } from 'react'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { usePostsApi } from '@/hooks/usePostsApi'
import { PostsValidator } from '@/lib/posts-validation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { useToast } from '@/components/ui/use-toast'
import { Loader2, Plus, X, Tag, Calendar, Globe, Upload, AlertCircle } from 'lucide-react'
import { CreatePostRequest, PostDto, SUPPORTED_PLATFORMS } from '@/types/posts'

interface CreatePostPopupProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: (post: PostDto) => void
  initialData?: Partial<CreatePostRequest>
  triggerElement?: React.ReactNode
  className?: string
}

export function CreatePostPopup({
  isOpen,
  onClose,
  onSuccess,
  initialData = {},
  triggerElement,
  className
}: CreatePostPopupProps) {
  const { t } = useGlobalLocale()
  const { toast } = useToast()
  const { createPost, loading } = usePostsApi({ autoLoad: false })

  // État du formulaire
  const [formData, setFormData] = useState<CreatePostRequest>({
    content: '',
    title: '',
    platforms: [],
    tags: [],
    scheduledFor: '',
    priority: 1,
    requiresApproval: false,
    ...initialData
  })

  // État local
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [tagInput, setTagInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Réinitialiser le formulaire à l'ouverture
  useEffect(() => {
    if (isOpen) {
      setFormData({
        content: '',
        title: '',
        platforms: [],
        tags: [],
        scheduledFor: '',
        priority: 1,
        requiresApproval: false,
        ...initialData
      })
      setErrors({})
      setTagInput('')
    }
  }, [isOpen, initialData])

  // Validation en temps réel
  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {}

    if (!formData.content.trim()) {
      newErrors.content = t('posts.validation.content_required', 'Le contenu est requis')
    }

    if (formData.content.length > 10000) {
      newErrors.content = t('posts.validation.content_too_long', 'Le contenu est trop long (max 10KB)')
    }

    if (formData.title && formData.title.length > 200) {
      newErrors.title = t('posts.validation.title_too_long', 'Le titre est trop long (max 200 caractères)')
    }

    if (formData.platforms.length === 0) {
      newErrors.platforms = t('posts.validation.platforms_required', 'Au moins une plateforme est requise')
    }

    if (formData.tags.length > 20) {
      newErrors.tags = t('posts.validation.too_many_tags', 'Trop de tags (max 20)')
    }

    if (formData.scheduledFor && new Date(formData.scheduledFor) <= new Date()) {
      newErrors.scheduledFor = t('posts.validation.future_date_required', 'La date doit être dans le futur')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Gestion des changements de formulaire
  const handleInputChange = (field: keyof CreatePostRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Effacer l'erreur du champ modifié
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  // Gestion des plateformes
  const togglePlatform = (platform: string) => {
    const newPlatforms = formData.platforms.includes(platform)
      ? formData.platforms.filter(p => p !== platform)
      : [...formData.platforms, platform]
    
    handleInputChange('platforms', newPlatforms)
  }

  // Gestion des tags
  const addTag = () => {
    const tag = tagInput.trim()
    if (tag && !formData.tags.includes(tag) && formData.tags.length < 20) {
      const newTags = [...formData.tags, tag]
      handleInputChange('tags', newTags)
      setTagInput('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    const newTags = formData.tags.filter(tag => tag !== tagToRemove)
    handleInputChange('tags', newTags)
  }

  const handleTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addTag()
    }
  }

  // Soumission du formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      toast({
        title: t('posts.validation.title', 'Erreur de validation'),
        description: t('posts.validation.check_fields', 'Veuillez vérifier les champs du formulaire'),
        variant: 'destructive'
      })
      return
    }

    setIsSubmitting(true)

    try {
      // Validation et sanitisation avec Zod
      const validation = PostsValidator.validateAndSanitizeCreatePost(formData)
      
      if (!validation.success) {
        const errorMessages = validation.error.errors.map(err => err.message).join(', ')
        toast({
          title: t('posts.validation.title', 'Erreur de validation'),
          description: errorMessages,
          variant: 'destructive'
        })
        return
      }

      // Création du post via l'API
      const newPost = await createPost(validation.data)
      
      if (newPost) {
        toast({
          title: t('posts.success.created', 'Post créé !'),
          description: t('posts.success.created_description', 'Votre post a été créé avec succès'),
        })
        
        onSuccess?.(newPost)
        onClose()
      } else {
        throw new Error('Échec de la création')
      }
    } catch (error: any) {
      console.error('Erreur lors de la création du post:', error)
      
      toast({
        title: t('posts.error.creation_failed', 'Erreur de création'),
        description: error.message || t('posts.error.unknown', 'Une erreur inattendue s\'est produite'),
        variant: 'destructive'
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Fermeture du popup
  const handleClose = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  return (
    <>
      {/* Élément déclencheur (optionnel) */}
      {triggerElement && (
        <div className={className} onClick={() => !isSubmitting && setIsOpen(true)}>
          {triggerElement}
        </div>
      )}

      {/* Modal de création */}
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              {t('posts.create.title', 'Créer un nouveau post')}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Contenu principal */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="content" className="text-sm font-medium">
                  {t('posts.form.content', 'Contenu du post')} *
                </Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => handleInputChange('content', e.target.value)}
                  placeholder={t('posts.form.content_placeholder', 'Rédigez le contenu de votre post...')}
                  className={`min-h-[120px] ${errors.content ? 'border-red-500' : ''}`}
                  disabled={isSubmitting}
                />
                {errors.content && (
                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.content}
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  {formData.content.length}/10000 caractères
                </p>
              </div>

              <div>
                <Label htmlFor="title" className="text-sm font-medium">
                  {t('posts.form.title', 'Titre (optionnel)')}
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder={t('posts.form.title_placeholder', 'Titre du post...')}
                  className={errors.title ? 'border-red-500' : ''}
                  disabled={isSubmitting}
                />
                {errors.title && (
                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.title}
                  </p>
                )}
              </div>
            </div>

            {/* Plateformes */}
            <div>
              <Label className="text-sm font-medium flex items-center gap-2">
                <Globe className="h-4 w-4" />
                {t('posts.form.platforms', 'Plateformes')} *
              </Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                {SUPPORTED_PLATFORMS.map((platform) => (
                  <div key={platform} className="flex items-center space-x-2">
                    <Checkbox
                      id={`platform-${platform}`}
                      checked={formData.platforms.includes(platform)}
                      onCheckedChange={() => togglePlatform(platform)}
                      disabled={isSubmitting}
                    />
                    <Label htmlFor={`platform-${platform}`} className="text-sm cursor-pointer">
                      {platform}
                    </Label>
                  </div>
                ))}
              </div>
              {errors.platforms && (
                <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.platforms}
                </p>
              )}
            </div>

            {/* Tags */}
            <div>
              <Label className="text-sm font-medium flex items-center gap-2">
                <Tag className="h-4 w-4" />
                {t('posts.form.tags', 'Tags')}
              </Label>
              <div className="flex gap-2 mt-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={handleTagKeyPress}
                  placeholder={t('posts.form.tag_placeholder', 'Ajouter un tag...')}
                  disabled={isSubmitting || formData.tags.length >= 20}
                  className="flex-1"
                />
                <Button
                  type="button"
                  onClick={addTag}
                  disabled={!tagInput.trim() || formData.tags.length >= 20 || isSubmitting}
                  variant="outline"
                  size="sm"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Tags existants */}
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                      {tag}
                                             <button
                         type="button"
                         onClick={() => removeTag(tag)}
                         disabled={isSubmitting}
                         className="ml-1 hover:text-red-500"
                         title={t('posts.form.remove_tag', 'Supprimer le tag')}
                       >
                         <X className="h-3 w-3" />
                       </button>
                    </Badge>
                  ))}
                </div>
              )}
              
              <p className="text-xs text-gray-500 mt-1">
                {formData.tags.length}/20 tags
              </p>
            </div>

            {/* Options avancées */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  {t('posts.form.advanced_options', 'Options avancées')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Programmation */}
                <div>
                  <Label htmlFor="scheduledFor" className="text-sm font-medium flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {t('posts.form.schedule', 'Programmer pour')}
                  </Label>
                  <Input
                    id="scheduledFor"
                    type="datetime-local"
                    value={formData.scheduledFor}
                    onChange={(e) => handleInputChange('scheduledFor', e.target.value)}
                    disabled={isSubmitting}
                    className={errors.scheduledFor ? 'border-red-500' : ''}
                  />
                  {errors.scheduledFor && (
                    <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.scheduledFor}
                    </p>
                  )}
                </div>

                {/* Priorité */}
                <div>
                  <Label htmlFor="priority" className="text-sm font-medium">
                    {t('posts.form.priority', 'Priorité')}
                  </Label>
                  <Select
                    value={formData.priority.toString()}
                    onValueChange={(value) => handleInputChange('priority', parseInt(value))}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">{t('posts.priority.low', 'Faible')}</SelectItem>
                      <SelectItem value="2">{t('posts.priority.medium', 'Moyenne')}</SelectItem>
                      <SelectItem value="3">{t('posts.priority.high', 'Élevée')}</SelectItem>
                      <SelectItem value="4">{t('posts.priority.urgent', 'Urgente')}</SelectItem>
                      <SelectItem value="5">{t('posts.priority.critical', 'Critique')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Approbation requise */}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="requiresApproval"
                    checked={formData.requiresApproval}
                    onCheckedChange={(checked) => handleInputChange('requiresApproval', checked)}
                    disabled={isSubmitting}
                  />
                  <Label htmlFor="requiresApproval" className="text-sm cursor-pointer">
                    {t('posts.form.requires_approval', 'Approbation requise avant publication')}
                  </Label>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <DialogFooter className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                {t('common.cancel', 'Annuler')}
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || loading}
                className="min-w-[100px]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    {t('common.creating', 'Création...')}
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    {t('posts.create.button', 'Créer le post')}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
