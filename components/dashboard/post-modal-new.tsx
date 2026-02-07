'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useToast } from '@/components/ui/use-toast'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RichTextEditor } from '@/components/ui/rich-text-editor'
import { SimpleTextEditor } from '@/components/ui/simple-text-editor'
import { DateTimePicker } from '@/components/ui/date-time-picker'
import { cn } from '@/lib/utils'
import {
  X,
  Save,
  Plus,
  Tag,
  ImageIcon,
  Settings,
  Video,
  Upload,
  Trash2,
  Globe,
  Play,
} from 'lucide-react'
import '@/styles/rich-text-editor.css'

interface Post {
  id: string
  title: string
  content: string
  scheduledAt: string
  status: string
  platform: string[]
  tags: string[]
}

interface AISuggestion {
  id: string
  type: 'content' | 'optimization' | 'trending' | 'schedule'
  title: string
  description: string
  content?: string
  confidence: number
  tags: string[]
  platforms: string[]
  estimatedEngagement: number
  createdAt: string
}

interface PostModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: () => void
  post?: Post | null
  selectedDate?: string
  aiSuggestion?: AISuggestion | null
  editPostId?: string
}

const platforms = [
  { value: 'FACEBOOK', label: 'Facebook', icon: '📘', color: 'bg-blue-500' },
  { value: 'INSTAGRAM', label: 'Instagram', icon: '📷', color: 'bg-pink-500' },
  { value: 'TWITTER', label: 'Twitter', icon: '🐦', color: 'bg-sky-500' },
  { value: 'LINKEDIN', label: 'LinkedIn', icon: '💼', color: 'bg-blue-700' },
  { value: 'YOUTUBE', label: 'YouTube', icon: '📺', color: 'bg-red-500' },
  { value: 'TIKTOK', label: 'TikTok', icon: '🎵', color: 'bg-black' },
  { value: 'BLOG', label: 'Blog', icon: '📝', color: 'bg-gray-600' },
  { value: 'EMAIL', label: 'Email', icon: '✉️', color: 'bg-green-500' },
]

const statusOptions = [
  { value: 'DRAFT', label: 'Brouillon', icon: '📝', color: 'text-gray-600' },
  { value: 'SCHEDULED', label: 'Planifié', icon: '⏰', color: 'text-blue-600' },
  { value: 'PUBLISHED', label: 'Publié', icon: '✅', color: 'text-green-600' },
]

export function PostModal({
  isOpen,
  onClose,
  onSave,
  post,
  selectedDate,
  aiSuggestion,
  editPostId,
}: PostModalProps) {
  // Protection anti-inversion de texte
  function fixReverseText(str: string) {
    if (!str) return ''

    // Nettoyer les caractères de contrôle bidirectionnels
    let cleanedStr = str.replace(/[\u202A-\u202E\u2066-\u2069]/g, '')

    // Si la chaîne est inversée (ex: tout en minuscules et pas d'espaces), on la remet à l'endroit
    if (cleanedStr.split('').reverse().join('') === cleanedStr) {
      cleanedStr = cleanedStr.split('').reverse().join('')
    }

    // Forcer la direction LTR dans le HTML
    cleanedStr = cleanedStr.replace(/<([^>]+)>/g, (match, tagContent) => {
      // Ajouter les attributs de direction LTR si pas déjà présents
      if (!tagContent.includes('direction') && !tagContent.includes('dir')) {
        return `<${tagContent} style="direction: ltr; unicode-bidi: normal;">`
      }
      return match
    })

    return cleanedStr
  }

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    scheduledAt: '',
    status: 'DRAFT',
    platform: [] as string[],
    tags: [] as string[],
    imageFiles: [] as File[],
    videoFile: null as File | null,
  })
  const [mediaItems, setMediaItems] = useState<
    Array<{
      id: string
      type: 'image' | 'video'
      file: File
      url: string
      name: string
    }>
  >([])
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [tagInput, setTagInput] = useState('')
  const [activeTab, setActiveTab] = useState<'content' | 'settings' | 'media'>(
    'content'
  )
  const [forceUpdate, setForceUpdate] = useState(0)
  const [isLoadingMedia, setIsLoadingMedia] = useState(false)
  const [mediaUpdateTrigger, setMediaUpdateTrigger] = useState(0)
  const [loadingPost, setLoadingPost] = useState(false)

  useEffect(() => {
    // Réinitialiser le formulaire quand la modale s'ouvre
    if (isOpen) {
      if (post) {
        // Mode édition d'un post existant
        setFormData({
          title: post.title || '',
          content: post.content || '',
          scheduledAt: post.scheduledAt || '',
          status: post.status || 'DRAFT',
          platform: Array.isArray(post.platform) ? post.platform : [],
          tags: Array.isArray(post.tags) ? post.tags : [],
          imageFiles: [],
          videoFile: null,
        })
      } else if (aiSuggestion) {
        // Mode création avec suggestion IA
        setFormData({
          title: aiSuggestion.title || '',
          content: aiSuggestion.content || '',
          scheduledAt: selectedDate || new Date().toISOString(),
          status: 'DRAFT',
          platform: aiSuggestion.platforms || [],
          tags: aiSuggestion.tags || [],
          imageFiles: [],
          videoFile: null,
        })
      } else {
        // Mode création normal
        setFormData({
          title: '',
          content: '',
          scheduledAt: selectedDate || new Date().toISOString(),
          status: 'DRAFT',
          platform: [],
          tags: [],
          imageFiles: [],
          videoFile: null,
        })
      }
    }
    // Réinitialiser les médias à chaque ouverture
    setMediaItems([])
    setErrors({})
    setTagInput('')
  }, [isOpen, post, aiSuggestion, selectedDate])

  // Force la mise à jour de l'interface quand des médias sont ajoutés
  useEffect(() => {
    if (mediaItems.length > 0) {
      setForceUpdate(prev => prev + 1)
    }
  }, [mediaItems.length])

  // Synchronisation en temps réel pour l'onglet média
  useEffect(() => {
    setMediaUpdateTrigger(prev => prev + 1)
  }, [mediaItems])

  // Badge compteur mémorisé
  const mediaBadgeCount = useMemo(() => mediaItems.length, [mediaItems])

  const handleCancel = useCallback(() => {
    // Réinitialiser les données
    setFormData({
      title: '',
      content: '',
      scheduledAt: selectedDate || new Date().toISOString(),
      status: 'DRAFT',
      platform: [],
      tags: [],
      imageFiles: [],
      videoFile: null,
    })
    setMediaItems([])
    setErrors({})
    setTagInput('')
    setActiveTab('content')
    setForceUpdate(0)
    setMediaUpdateTrigger(0)
    setLoadingPost(false)
    setIsLoading(false)
    setIsLoadingMedia(false)

    // Fermer le modal
    onClose()
  }, [onClose, selectedDate])

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est requis'
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Le contenu est requis'
    }

    if (!formData.scheduledAt) {
      newErrors.scheduledAt = 'La date de publication est requise'
    }

    if (formData.platform.length === 0) {
      newErrors.platform = 'Sélectionnez au moins une plateforme'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsLoading(true)

    try {
      const method = post ? 'PUT' : 'POST'
      const url = post ? `/api/posts/${post.id}` : '/api/posts'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title,
          content: formData.content,
          scheduledAt: formData.scheduledAt,
          status: formData.status,
          platform: formData.platform,
          tags: formData.tags,
        }),
      })

      if (response.ok) {
        onSave()
        onClose()
      } else {
        const errorData = await response.json()
        setErrors({ general: errorData.message || 'Une erreur est survenue' })
      }
    } catch (error) {
      setErrors({ general: 'Erreur de connexion au serveur' })
    } finally {
      setIsLoading(false)
    }
  }

  const togglePlatform = (platform: string) => {
    setFormData(prev => ({
      ...prev,
      platform: prev.platform.includes(platform)
        ? prev.platform.filter(p => p !== platform)
        : [...prev.platform, platform],
    }))
  }

  const addTag = () => {
    const tags = Array.isArray(formData.tags) ? formData.tags : []
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...(Array.isArray(prev.tags) ? prev.tags : []), tagInput.trim()],
      }))
      setTagInput('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: (Array.isArray(prev.tags) ? prev.tags : []).filter(
        tag => tag !== tagToRemove
      ),
    }))
  }

  const handleMediaUpload = (files: FileList, type: 'image' | 'video') => {
    console.log('handleMediaUpload appelé:', {
      files: files.length,
      type,
      currentMedia: mediaItems.length,
    })
    setIsLoadingMedia(true)

    if (type === 'image') {
      const currentImageCount = mediaItems.filter(
        item => item.type === 'image'
      ).length
      const availableSlots = 10 - currentImageCount
      const filesToProcess = Array.from(files).slice(0, availableSlots)

      if (filesToProcess.length === 0) {
        setIsLoadingMedia(false)
        return
      }

      // Traitement des images une par une
      filesToProcess.forEach((file, index) => {
        if (file.type.startsWith('image/')) {
          const reader = new FileReader()
          reader.onload = e => {
            const newItem = {
              id: `img-${Date.now()}-${index}-${Math.random()}`,
              type: 'image' as const,
              file,
              url: e.target?.result as string,
              name: file.name,
            }

            setMediaItems(prev => {
              const updated = [...prev, newItem]
              console.log(
                'Image ajoutée:',
                newItem.name,
                'Total:',
                updated.length
              )
              // Force update immédiat
              setTimeout(() => {
                setMediaUpdateTrigger(current => current + 1)
                setForceUpdate(current => current + 1)
              }, 50)
              return updated
            })
          }
          reader.readAsDataURL(file)
        }
      })

      setFormData(prev => ({
        ...prev,
        imageFiles: [...prev.imageFiles, ...filesToProcess],
      }))

      setTimeout(() => setIsLoadingMedia(false), 300)
    } else if (type === 'video' && files[0]) {
      const currentVideoCount = mediaItems.filter(
        item => item.type === 'video'
      ).length
      if (currentVideoCount >= 1) {
        alert("Vous ne pouvez ajouter qu'une seule vidéo par post.")
        setIsLoadingMedia(false)
        return
      }

      const file = files[0]
      if (file.type.startsWith('video/')) {
        const reader = new FileReader()
        reader.onload = e => {
          const newItem = {
            id: `video-${Date.now()}-${Math.random()}`,
            type: 'video' as const,
            file,
            url: e.target?.result as string,
            name: file.name,
          }

          setMediaItems(prev => {
            const updated = [...prev, newItem]
            console.log(
              'Vidéo ajoutée:',
              newItem.name,
              'Total:',
              updated.length
            )
            // Force update immédiat
            setTimeout(() => {
              setMediaUpdateTrigger(current => current + 1)
              setForceUpdate(current => current + 1)
            }, 50)
            return updated
          })
        }
        reader.readAsDataURL(file)

        setFormData(prev => ({
          ...prev,
          videoFile: file,
        }))

        setTimeout(() => setIsLoadingMedia(false), 300)
      } else {
        setIsLoadingMedia(false)
      }
    } else {
      setIsLoadingMedia(false)
    }
  }

  const removeMediaItem = (id: string) => {
    const itemToRemove = mediaItems.find(item => item.id === id)
    if (!itemToRemove) return

    setMediaItems(prev => prev.filter(item => item.id !== id))

    if (itemToRemove.type === 'image') {
      setFormData(prev => ({
        ...prev,
        imageFiles: prev.imageFiles.filter(
          file => file.name !== itemToRemove.file.name
        ),
      }))
    } else if (itemToRemove.type === 'video') {
      setFormData(prev => ({
        ...prev,
        videoFile: null,
      }))
    }

    // Force update après suppression
    setForceUpdate(prev => prev + 1)
  }

  const handleTabChange = (tab: 'content' | 'settings' | 'media') => {
    setActiveTab(tab)
    // Force refresh pour l'onglet média
    if (tab === 'media') {
      setTimeout(() => {
        setForceUpdate(prev => prev + 1)
      }, 10)
    }
  }

  if (!isOpen) return null

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'>
      <div className='bg-white rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl'>
        {/* Header */}
        <div className='flex items-center justify-between p-6 border-b border-gray-200'>
          <div>
            <h2 className='text-2xl font-bold text-gray-900'>
              {post ? 'Modifier le post' : 'Créer un nouveau post'}
            </h2>
            <p className='text-gray-600 text-sm mt-1'>
              {aiSuggestion ? (
                <span className='flex items-center gap-2'>
                  <span className='inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium'>
                    🤖 Suggestion IA
                  </span>
                  Pré-rempli avec les données de la suggestion
                </span>
              ) : (
                'Rédigez votre contenu et sélectionnez les plateformes de diffusion'
              )}
            </p>
          </div>
          <Button
            variant='ghost'
            size='sm'
            onClick={onClose}
            className='h-10 w-10 p-0 rounded-full hover:bg-gray-100'
          >
            <X className='h-5 w-5' />
          </Button>
        </div>

        {/* Tabs */}
        <div className='flex border-b border-gray-200'>
          {[
            { id: 'content', label: 'Contenu', icon: ImageIcon },
            { id: 'settings', label: 'Paramètres', icon: Settings },
            { id: 'media', label: 'Médias', icon: Video },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={`${id}-${forceUpdate}-${mediaUpdateTrigger}`}
              onClick={() => handleTabChange(id as any)}
              className={cn(
                'flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors',
                activeTab === id
                  ? 'border-blue-500 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              )}
            >
              <Icon className='h-4 w-4' />
              {label}
              {id === 'media' && mediaBadgeCount > 0 && (
                <span className='ml-1 bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full'>
                  {mediaBadgeCount}
                </span>
              )}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className='flex-1 flex flex-col'>
          {/* Content */}
          <div className='flex-1 overflow-y-auto'>
            <div className='p-6 space-y-6'>
              {activeTab === 'content' && (
                <>
                  {/* Title */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Titre du post *
                    </label>
                    <Input
                      value={formData.title}
                      onChange={e =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      placeholder='Donnez un titre accrocheur à votre post...'
                      className='h-12 text-lg'
                    />
                    {errors.title && (
                      <p className='text-red-600 text-sm mt-1'>
                        {errors.title}
                      </p>
                    )}
                  </div>

                  {/* Rich Text Content */}
                  <div className='rich-text-editor'>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Contenu du post *
                    </label>
                    {/* Utiliser l'éditeur simple pour éviter les problèmes de direction du texte */}
                    <SimpleTextEditor
                      value={formData.content}
                      onChange={(content: string) =>
                        setFormData({ ...formData, content })
                      }
                      onMediaUpload={handleMediaUpload}
                      placeholder="Rédigez votre contenu ici... Utilisez la barre d'outils pour mettre en forme votre texte et ajouter des médias."
                      className='min-h-[300px]'
                      mediaItems={mediaItems}
                      onRemoveMedia={removeMediaItem}
                      onClearMedia={() => setMediaItems([])}
                    />
                    {errors.content && (
                      <p className='text-red-600 text-sm mt-1'>
                        {errors.content}
                      </p>
                    )}
                  </div>
                </>
              )}

              {activeTab === 'settings' && (
                <>
                  {/* Platform Selection */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-3'>
                      Plateformes de diffusion *
                    </label>
                    <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3'>
                      {platforms.map(platform => (
                        <div
                          key={platform.value}
                          onClick={() => togglePlatform(platform.value)}
                          className={cn(
                            'flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all',
                            formData.platform.includes(platform.value)
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          )}
                        >
                          <span className='text-lg'>{platform.icon}</span>
                          <span className='text-sm font-medium'>
                            {platform.label}
                          </span>
                        </div>
                      ))}
                    </div>
                    {errors.platform && (
                      <p className='text-red-600 text-sm mt-1'>
                        {errors.platform}
                      </p>
                    )}
                  </div>

                  {/* Status */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-3'>
                      Statut de publication
                    </label>
                    <div className='flex flex-wrap gap-3'>
                      {statusOptions.map(status => (
                        <div
                          key={status.value}
                          onClick={() =>
                            setFormData({ ...formData, status: status.value })
                          }
                          className={cn(
                            'flex items-center gap-2 px-4 py-2 rounded-lg border-2 cursor-pointer transition-all',
                            formData.status === status.value
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          )}
                        >
                          <span>{status.icon}</span>
                          <span className='text-sm font-medium'>
                            {status.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Scheduled Date */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-3'>
                      Date et heure de publication *
                    </label>
                    <DateTimePicker
                      value={formData.scheduledAt}
                      onChange={(value: string) =>
                        setFormData({ ...formData, scheduledAt: value })
                      }
                      placeholder="Choisir la date et l'heure de publication..."
                      minDate={new Date()}
                      className='w-full'
                    />
                    {errors.scheduledAt && (
                      <p className='text-red-600 text-sm mt-1'>
                        {errors.scheduledAt}
                      </p>
                    )}
                  </div>

                  {/* Tags */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Tags
                    </label>
                    <div className='flex gap-2 mb-3'>
                      <Input
                        value={tagInput}
                        onChange={e => setTagInput(e.target.value)}
                        placeholder='Ajouter un tag...'
                        onKeyPress={e =>
                          e.key === 'Enter' && (e.preventDefault(), addTag())
                        }
                        className='flex-1'
                      />
                      <Button type='button' onClick={addTag} variant='outline'>
                        <Plus className='h-4 w-4' />
                      </Button>
                    </div>
                    <div className='flex flex-wrap gap-2'>
                      {Array.isArray(formData.tags)
                        ? formData.tags.map(tag => (
                            <span
                              key={tag}
                              className='flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm'
                            >
                              <Tag className='h-3 w-3' />
                              {tag}
                              <button
                                type='button'
                                onClick={() => removeTag(tag)}
                                className='ml-1 hover:text-blue-900'
                                title={`Supprimer le tag ${tag}`}
                                aria-label={`Supprimer le tag ${tag}`}
                              >
                                <X className='h-3 w-3' />
                              </button>
                            </span>
                          ))
                        : null}
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'media' && (
                <div
                  key={`media-content-${forceUpdate}-${mediaItems.length}-${mediaUpdateTrigger}`}
                  className='space-y-6'
                >
                  {/* Stats des médias */}
                  <div className='grid grid-cols-2 gap-4'>
                    <div
                      className={cn(
                        'border rounded-lg p-4 text-center transition-colors',
                        mediaItems.filter(item => item.type === 'image')
                          .length >= 10
                          ? 'bg-red-50 border-red-200'
                          : 'bg-blue-50 border-blue-200'
                      )}
                    >
                      <ImageIcon
                        className={cn(
                          'h-8 w-8 mx-auto mb-2',
                          mediaItems.filter(item => item.type === 'image')
                            .length >= 10
                            ? 'text-red-600'
                            : 'text-blue-600'
                        )}
                      />
                      <p
                        className={cn(
                          'text-2xl font-bold',
                          mediaItems.filter(item => item.type === 'image')
                            .length >= 10
                            ? 'text-red-700'
                            : 'text-blue-700'
                        )}
                      >
                        {
                          mediaItems.filter(item => item.type === 'image')
                            .length
                        }
                      </p>
                      <p
                        className={cn(
                          'text-sm',
                          mediaItems.filter(item => item.type === 'image')
                            .length >= 10
                            ? 'text-red-600'
                            : 'text-blue-600'
                        )}
                      >
                        Images / 10 max
                        {mediaItems.filter(item => item.type === 'image')
                          .length >= 10 && (
                          <span className='ml-1 bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full text-xs'>
                            LIMITE
                          </span>
                        )}
                      </p>
                    </div>
                    <div
                      className={cn(
                        'border rounded-lg p-4 text-center transition-colors',
                        mediaItems.filter(item => item.type === 'video')
                          .length >= 1
                          ? 'bg-red-50 border-red-200'
                          : 'bg-purple-50 border-purple-200'
                      )}
                    >
                      <Video
                        className={cn(
                          'h-8 w-8 mx-auto mb-2',
                          mediaItems.filter(item => item.type === 'video')
                            .length >= 1
                            ? 'text-red-600'
                            : 'text-purple-600'
                        )}
                      />
                      <p
                        className={cn(
                          'text-2xl font-bold',
                          mediaItems.filter(item => item.type === 'video')
                            .length >= 1
                            ? 'text-red-700'
                            : 'text-purple-700'
                        )}
                      >
                        {
                          mediaItems.filter(item => item.type === 'video')
                            .length
                        }
                      </p>
                      <p
                        className={cn(
                          'text-sm',
                          mediaItems.filter(item => item.type === 'video')
                            .length >= 1
                            ? 'text-red-600'
                            : 'text-purple-600'
                        )}
                      >
                        Vidéos / 1 max
                        {mediaItems.filter(item => item.type === 'video')
                          .length >= 1 && (
                          <span className='ml-1 bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full text-xs'>
                            LIMITE
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Liste des médias */}
                  {mediaItems.length > 0 ? (
                    <div>
                      <div className='flex items-center justify-between mb-4'>
                        <h4 className='text-lg font-semibold text-gray-900 flex items-center gap-2'>
                          <Upload className='h-5 w-5 text-blue-600' />
                          Médias attachés ({mediaItems.length})
                          {isLoadingMedia && (
                            <div className='animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent' />
                          )}
                        </h4>
                        <Button
                          type='button'
                          variant='outline'
                          onClick={() => setMediaItems([])}
                          className='text-red-600 hover:text-red-700 hover:bg-red-50'
                          disabled={mediaItems.length === 0}
                        >
                          <Trash2 className='h-4 w-4 mr-2' />
                          Tout supprimer
                        </Button>
                      </div>

                      <div className='space-y-3 max-h-96 overflow-y-auto'>
                        {mediaItems.map((item, index) => (
                          <div
                            key={`${item.id}-${index}-${forceUpdate}`}
                            className='flex items-center gap-4 p-4 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors'
                          >
                            <div className='flex-shrink-0'>
                              {item.type === 'image' ? (
                                <div className='w-16 h-16 rounded-lg overflow-hidden bg-gray-200'>
                                  <img
                                    src={item.url}
                                    alt={item.name}
                                    className='w-full h-full object-cover'
                                    loading='lazy'
                                  />
                                </div>
                              ) : (
                                <div className='w-16 h-16 rounded-lg overflow-hidden bg-gray-900 flex items-center justify-center'>
                                  <Play className='h-6 w-6 text-white' />
                                </div>
                              )}
                            </div>

                            <div className='flex-1 min-w-0 mr-4'>
                              <h5 className='font-medium text-gray-900 truncate mb-1'>
                                {item.name}
                              </h5>
                              <div className='flex items-center gap-2 text-sm text-gray-600'>
                                {item.type === 'image' ? (
                                  <>
                                    <ImageIcon className='h-4 w-4 text-blue-500' />
                                    <span>Image</span>
                                  </>
                                ) : (
                                  <>
                                    <Video className='h-4 w-4 text-purple-500' />
                                    <span>Vidéo</span>
                                  </>
                                )}
                                <span className='text-gray-400'>•</span>
                                <span className='font-mono'>
                                  {(item.file.size / 1024 / 1024).toFixed(1)} MB
                                </span>
                              </div>
                            </div>

                            <div className='flex-shrink-0'>
                              <Button
                                type='button'
                                variant='ghost'
                                size='sm'
                                onClick={() => removeMediaItem(item.id)}
                                className='h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-100 rounded-full transition-colors'
                                title={`Supprimer ${item.name}`}
                              >
                                <X className='h-4 w-4' />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Actions sur les médias */}
                      <div className='flex items-center justify-between pt-4 border-t border-gray-200'>
                        <p className='text-sm text-gray-600'>
                          Vous pouvez ajouter des médias directement dans
                          l'éditeur de contenu
                        </p>
                        <Button
                          type='button'
                          variant='outline'
                          onClick={() => setActiveTab('content')}
                          className='text-blue-600 border-blue-300 hover:bg-blue-50'
                        >
                          Aller au contenu
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className='text-center py-12 border-2 border-dashed border-gray-300 rounded-lg'>
                      <Upload className='h-16 w-16 text-gray-400 mx-auto mb-4' />
                      <h3 className='text-lg font-semibold text-gray-700 mb-2'>
                        Aucun média attaché
                      </h3>
                      <p className='text-gray-600 mb-4'>
                        Ajoutez des images et vidéos depuis l'onglet Contenu
                      </p>
                      <Button
                        type='button'
                        variant='outline'
                        onClick={() => setActiveTab('content')}
                        className='text-blue-600 border-blue-300 hover:bg-blue-50'
                      >
                        Aller au contenu
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className='flex items-center justify-between p-6 bg-gray-50 border-t border-gray-200'>
            <div className='flex items-center gap-4 text-sm text-gray-600'>
              <div className='flex items-center gap-1'>
                <Globe className='h-4 w-4' />
                <span>{formData.platform.length} plateforme(s)</span>
              </div>
              <div className='flex items-center gap-1'>
                <Tag className='h-4 w-4' />
                <span>
                  {(Array.isArray(formData.tags) ? formData.tags : []).length}{' '}
                  tag(s)
                </span>
              </div>
            </div>

            <div className='flex gap-3'>
              <Button
                type='button'
                variant='outline'
                onClick={handleCancel}
                disabled={false} // Toujours permettre l'annulation
              >
                Annuler
              </Button>
              <Button
                type='submit'
                disabled={isLoading}
                className='bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 min-w-[120px]'
              >
                {isLoading ? (
                  <div className='flex items-center gap-2'>
                    <div className='animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent' />
                    <span>Sauvegarde...</span>
                  </div>
                ) : (
                  <div className='flex items-center gap-2'>
                    <Save className='h-4 w-4' />
                    <span>{post ? 'Modifier' : 'Créer'}</span>
                  </div>
                )}
              </Button>
            </div>
          </div>

          {errors.general && (
            <div className='px-6 py-3 bg-red-50 border-t border-red-200'>
              <p className='text-red-600 text-sm'>{errors.general}</p>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
