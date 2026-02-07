'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  X,
  Save,
  Calendar,
  Upload,
  Plus,
  Image as ImageIcon,
} from 'lucide-react'

interface Post {
  id: string
  title: string
  content: string
  scheduledAt: string
  status: string
  platform: string[]
  tags: string[]
}

interface PostModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: () => void
  post?: Post | null
}

const platforms = [
  { value: 'FACEBOOK', label: 'Facebook' },
  { value: 'INSTAGRAM', label: 'Instagram' },
  { value: 'TWITTER', label: 'Twitter' },
  { value: 'LINKEDIN', label: 'LinkedIn' },
  { value: 'YOUTUBE', label: 'YouTube' },
  { value: 'TIKTOK', label: 'TikTok' },
  { value: 'BLOG', label: 'Blog' },
  { value: 'EMAIL', label: 'Email' },
]

const statusOptions = [
  { value: 'DRAFT', label: 'Brouillon' },
  { value: 'SCHEDULED', label: 'Planifié' },
  { value: 'PUBLISHED', label: 'Publié' },
]

export function PostModal({ isOpen, onClose, onSave, post }: PostModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    scheduledAt: '',
    status: 'DRAFT',
    platform: [] as string[],
    tags: [] as string[],
    imageFile: null as File | null,
  })
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [tagInput, setTagInput] = useState('')

  useEffect(() => {
    if (isOpen && post) {
      setFormData({
        title: post.title || '',
        content: post.content || '',
        scheduledAt: post.scheduledAt
          ? new Date(post.scheduledAt).toISOString().slice(0, 16)
          : '',
        status: post.status || 'DRAFT',
        platform: post.platform || [],
        tags: post.tags || [],
        imageFile: null,
      })
    } else if (isOpen) {
      setFormData({
        title: '',
        content: '',
        scheduledAt: '',
        status: 'DRAFT',
        platform: [],
        tags: [],
        imageFile: null,
      })
      setImagePreview(null)
    }
  }, [isOpen, post])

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
      const url = post?.id ? `/api/posts/${post.id}` : '/api/posts'
      const method = post?.id ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          scheduledAt: new Date(formData.scheduledAt).toISOString(),
        }),
      })

      if (response.ok) {
        onSave()
      } else {
        const data = await response.json()
        setErrors({ general: data.message || 'Une erreur est survenue' })
      }
    } catch (error) {
      setErrors({ general: 'Une erreur est survenue lors de la sauvegarde' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handlePlatformToggle = (platform: string) => {
    const newPlatforms = formData.platform.includes(platform)
      ? formData.platform.filter(p => p !== platform)
      : [...formData.platform, platform]

    handleInputChange('platform', newPlatforms)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData(prev => ({ ...prev, imageFile: file }))

      // Create preview
      const reader = new FileReader()
      reader.onload = e => {
        setImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, imageFile: null }))
    setImagePreview(null)
  }

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      handleInputChange('tags', [...formData.tags, tagInput.trim()])
      setTagInput('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    handleInputChange(
      'tags',
      formData.tags.filter(tag => tag !== tagToRemove)
    )
  }

  if (!isOpen) return null

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
      <Card className='w-full max-w-2xl max-h-[90vh] overflow-auto m-4'>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <CardTitle className='text-xl font-semibold'>
              {post ? 'Modifier le post' : 'Ajouter un post'}
            </CardTitle>
            <Button
              variant='ghost'
              size='sm'
              onClick={onClose}
              className='h-6 w-6 p-0'
            >
              <X className='h-4 w-4' />
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className='space-y-6'>
            {errors.general && (
              <div className='bg-red-50 border border-red-200 rounded-md p-4'>
                <p className='text-sm text-red-800'>{errors.general}</p>
              </div>
            )}

            {/* Title */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Titre
              </label>
              <Input
                value={formData.title}
                onChange={e => handleInputChange('title', e.target.value)}
                placeholder='Saisissez le titre de votre post...'
                variant={errors.title ? 'error' : 'default'}
              />
              {errors.title && (
                <p className='mt-1 text-sm text-red-600'>{errors.title}</p>
              )}
            </div>

            {/* Content */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Contenu du post
              </label>
              <textarea
                value={formData.content}
                onChange={e => handleInputChange('content', e.target.value)}
                placeholder='Rédigez le contenu de votre post...'
                rows={6}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.content ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.content && (
                <p className='mt-1 text-sm text-red-600'>{errors.content}</p>
              )}
            </div>

            {/* Image Upload */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Image
              </label>

              {imagePreview ? (
                <div className='relative inline-block'>
                  <img
                    src={imagePreview}
                    alt='Preview'
                    className='w-32 h-32 object-cover rounded-lg border-2 border-gray-200'
                  />
                  <button
                    type='button'
                    onClick={handleRemoveImage}
                    aria-label="Supprimer l'image"
                    className='absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600'
                  >
                    <X className='w-4 h-4' />
                  </button>
                </div>
              ) : (
                <div className='border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors'>
                  <input
                    type='file'
                    accept='image/*'
                    onChange={handleImageUpload}
                    className='hidden'
                    id='image-upload'
                  />
                  <label htmlFor='image-upload' className='cursor-pointer'>
                    <div className='flex flex-col items-center'>
                      <Plus className='w-12 h-12 text-gray-400 mb-2' />
                      <p className='text-sm text-gray-600 font-medium'>Image</p>
                    </div>
                  </label>
                </div>
              )}
            </div>

            {/* Platforms */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Canal
              </label>
              <select
                value={formData.platform[0] || 'FACEBOOK'}
                onChange={e => handleInputChange('platform', [e.target.value])}
                aria-label='Sélectionner le canal de publication'
                className='w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
              >
                {platforms.map(platform => (
                  <option key={platform.value} value={platform.value}>
                    {platform.label}
                  </option>
                ))}
              </select>
              {errors.platform && (
                <p className='mt-1 text-sm text-red-600'>{errors.platform}</p>
              )}
            </div>

            {/* Date and Time */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Date et heure
              </label>
              <Input
                type='datetime-local'
                value={formData.scheduledAt}
                onChange={e => handleInputChange('scheduledAt', e.target.value)}
                variant={errors.scheduledAt ? 'error' : 'default'}
              />
              {errors.scheduledAt && (
                <p className='mt-1 text-sm text-red-600'>
                  {errors.scheduledAt}
                </p>
              )}
            </div>

            {/* Buttons */}
            <div className='flex justify-between pt-4 border-t'>
              <Button
                type='button'
                variant='outline'
                onClick={() => handleInputChange('status', 'DRAFT')}
                disabled={isLoading}
              >
                Enregistrer le brouillon
              </Button>
              <Button
                type='submit'
                onClick={() => handleInputChange('status', 'SCHEDULED')}
                disabled={isLoading}
                className='bg-green-600 hover:bg-green-700'
              >
                {isLoading ? 'Planification...' : 'Planifier'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
