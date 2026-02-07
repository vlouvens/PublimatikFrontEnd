/**
 * Composant exemple d'intégration sécurisée avec l'API Publimatik
 * Démontre l'utilisation des hooks, validation, gestion d'erreurs
 */

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'
import {
  useAuth,
  usePosts,
  useCreatePost,
  useFileUpload,
  useSubscription,
  useFeatureAccess,
  useRateLimit,
} from '@/hooks/usePublimatikApi'
import { CreatePostRequest } from '@/types/auth'

/**
 * Composant de création de post sécurisé
 */
export function SecurePostCreator() {
  const [postData, setPostData] = useState<CreatePostRequest>({
    title: '',
    content: '',
    imageUrl: '',
    tags: [],
    targetPlatforms: [],
    status: 'Draft',
  })
  const [tagInput, setTagInput] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const { user } = useAuth()
  const { createPost, loading: creatingPost } = useCreatePost()
  const { uploadFile, uploading, progress } = useFileUpload()
  const { data: subscription } = useSubscription()
  const { data: canCreatePost } = useFeatureAccess('create_post')
  const { checkRateLimit, recordRequest } = useRateLimit()

  // Validation en temps réel
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateField = (field: string, value: any) => {
    const newErrors = { ...errors }

    switch (field) {
      case 'title':
        if (!value || value.length < 2) {
          newErrors.title = 'Le titre doit contenir au moins 2 caractères'
        } else if (value.length > 500) {
          newErrors.title = 'Le titre ne peut pas dépasser 500 caractères'
        } else {
          delete newErrors.title
        }
        break

      case 'content':
        if (!value || value.length < 10) {
          newErrors.content = 'Le contenu doit contenir au moins 10 caractères'
        } else if (value.length > 5000) {
          newErrors.content = 'Le contenu ne peut pas dépasser 5000 caractères'
        } else {
          delete newErrors.content
        }
        break

      case 'tags':
        if (value.length > 10) {
          newErrors.tags = 'Maximum 10 tags autorisés'
        } else {
          delete newErrors.tags
        }
        break
    }

    setErrors(newErrors)
  }

  const handleInputChange = (field: keyof CreatePostRequest, value: any) => {
    setPostData(prev => ({ ...prev, [field]: value }))
    validateField(field, value)
  }

  const addTag = () => {
    if (
      tagInput.trim() &&
      postData.tags &&
      !postData.tags.includes(tagInput.trim()) &&
      postData.tags.length < 10
    ) {
      const newTags = [...postData.tags, tagInput.trim()]
      handleInputChange('tags', newTags)
      setTagInput('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    if (postData.tags) {
      const newTags = postData.tags.filter(tag => tag !== tagToRemove)
      handleInputChange('tags', newTags)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validation côté client selon le guide
      const maxSize = 10 * 1024 * 1024 // 10MB
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif']

      if (file.size > maxSize) {
        toast.error('Le fichier ne peut pas dépasser 10MB')
        return
      }

      if (!allowedTypes.includes(file.type)) {
        toast.error('Format de fichier non supporté. Utilisez JPG, PNG ou GIF')
        return
      }

      setSelectedFile(file)
    }
  }

  const handleUploadFile = async () => {
    if (!selectedFile) return

    try {
      const result = await uploadFile(
        selectedFile,
        `Image pour: ${postData.title}`,
        postData.tags,
        'post-media'
      )

      handleInputChange('imageUrl', result.url)
      toast.success('Image uploadée avec succès')
      setSelectedFile(null)
    } catch (error) {
      toast.error("Erreur lors de l'upload de l'image")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Vérification rate limiting côté client
    if (!checkRateLimit('/posts', 'POST')) {
      toast.error('Trop de requêtes. Veuillez patienter.')
      return
    }

    // Validation finale
    if (Object.keys(errors).length > 0) {
      toast.error('Veuillez corriger les erreurs avant de continuer')
      return
    }

    if (!postData.title || !postData.content) {
      toast.error('Titre et contenu sont requis')
      return
    }

    try {
      await createPost(postData)

      // Enregistrer la requête pour le rate limiting
      recordRequest('/posts', 'POST')

      // Reset du formulaire
      setPostData({
        title: '',
        content: '',
        imageUrl: '',
        tags: [],
        targetPlatforms: [],
        status: 'Draft',
      })

      toast.success('Post créé avec succès!')
    } catch (error) {
      // L'erreur est déjà gérée par le hook
    }
  }

  // Vérification des quotas en temps réel
  useEffect(() => {
    if (canCreatePost && !canCreatePost.canUse) {
      toast.warning(
        `Quota de posts dépassé (${canCreatePost.currentUsage}/${canCreatePost.limit}). ` +
          `Plan requis: ${canCreatePost.requiredPlan}`
      )
    }
  }, [canCreatePost])

  return (
    <Card className='w-full max-w-2xl mx-auto'>
      <CardHeader>
        <CardTitle>Créer un nouveau post</CardTitle>

        {/* Informations de sécurité et quota */}
        <div className='flex flex-wrap gap-2'>
          {subscription?.currentSubscription && (
            <Badge variant='outline'>
              Plan: {subscription.currentSubscription.planId}
            </Badge>
          )}

          {canCreatePost && (
            <Badge variant={canCreatePost.canUse ? 'default' : 'destructive'}>
              Posts: {canCreatePost.currentUsage}/
              {canCreatePost.limit === -1 ? '∞' : canCreatePost.limit}
            </Badge>
          )}

          <Badge variant='outline'>
            Utilisateur: {user?.role || 'Unknown'}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className='space-y-6'>
          {/* Titre */}
          <div className='space-y-2'>
            <Label htmlFor='title'>
              Titre *
              <span className='text-xs text-muted-foreground ml-2'>
                ({postData.title.length}/500)
              </span>
            </Label>
            <Input
              id='title'
              type='text'
              value={postData.title}
              onChange={e => handleInputChange('title', e.target.value)}
              className={errors.title ? 'border-red-500' : ''}
              placeholder='Entrez le titre de votre post...'
              maxLength={500}
            />
            {errors.title && (
              <p className='text-sm text-red-500'>{errors.title}</p>
            )}
          </div>

          {/* Contenu */}
          <div className='space-y-2'>
            <Label htmlFor='content'>
              Contenu *
              <span className='text-xs text-muted-foreground ml-2'>
                ({postData.content.length}/5000)
              </span>
            </Label>
            <Textarea
              id='content'
              value={postData.content}
              onChange={e => handleInputChange('content', e.target.value)}
              className={errors.content ? 'border-red-500' : ''}
              placeholder='Rédigez votre contenu...'
              rows={6}
              maxLength={5000}
            />
            {errors.content && (
              <p className='text-sm text-red-500'>{errors.content}</p>
            )}
          </div>

          {/* Upload d'image */}
          <div className='space-y-2'>
            <Label>Image (optionnel)</Label>
            <div className='flex gap-2'>
              <Input
                type='file'
                accept='image/*'
                onChange={handleFileSelect}
                className='flex-1'
              />
              {selectedFile && (
                <Button
                  type='button'
                  onClick={handleUploadFile}
                  disabled={uploading}
                  variant='outline'
                >
                  {uploading ? 'Upload...' : 'Upload'}
                </Button>
              )}
            </div>

            {uploading && (
              <div className='space-y-2'>
                <Progress value={progress} className='w-full' />
                <p className='text-xs text-muted-foreground'>
                  Upload en cours... {progress}%
                </p>
              </div>
            )}

            {postData.imageUrl && (
              <div className='mt-2'>
                <img
                  src={postData.imageUrl}
                  alt='Preview'
                  className='max-h-32 rounded border'
                />
              </div>
            )}
          </div>

          {/* Tags */}
          <div className='space-y-2'>
            <Label>
              Tags
              <span className='text-xs text-muted-foreground ml-2'>
                ({postData.tags?.length || 0}/10)
              </span>
            </Label>
            <div className='flex gap-2'>
              <Input
                type='text'
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                placeholder='Ajouter un tag...'
                onKeyPress={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addTag()
                  }
                }}
              />
              <Button
                type='button'
                onClick={addTag}
                variant='outline'
                disabled={
                  !tagInput.trim() || (postData.tags?.length || 0) >= 10
                }
              >
                Ajouter
              </Button>
            </div>

            {postData.tags && postData.tags.length > 0 && (
              <div className='flex flex-wrap gap-1 mt-2'>
                {postData.tags.map(tag => (
                  <Badge
                    key={tag}
                    variant='secondary'
                    className='cursor-pointer'
                    onClick={() => removeTag(tag)}
                  >
                    {tag} ×
                  </Badge>
                ))}
              </div>
            )}

            {errors.tags && (
              <p className='text-sm text-red-500'>{errors.tags}</p>
            )}
          </div>

          {/* Plateformes cibles */}
          <div className='space-y-2'>
            <Label>Plateformes cibles</Label>
            <div className='grid grid-cols-2 gap-2'>
              {['Facebook', 'Twitter', 'Instagram', 'LinkedIn'].map(
                platform => (
                  <label key={platform} className='flex items-center space-x-2'>
                    <input
                      type='checkbox'
                      checked={
                        postData.targetPlatforms?.includes(platform) || false
                      }
                      onChange={e => {
                        const platforms = postData.targetPlatforms || []
                        if (e.target.checked) {
                          handleInputChange('targetPlatforms', [
                            ...platforms,
                            platform,
                          ])
                        } else {
                          handleInputChange(
                            'targetPlatforms',
                            platforms.filter(p => p !== platform)
                          )
                        }
                      }}
                    />
                    <span>{platform}</span>
                  </label>
                )
              )}
            </div>
          </div>

          {/* Statut */}
          <div className='space-y-2'>
            <Label htmlFor='status'>Statut</Label>
            <select
              id='status'
              value={postData.status}
              onChange={e =>
                handleInputChange(
                  'status',
                  e.target.value as 'Draft' | 'Scheduled'
                )
              }
              className='w-full p-2 border rounded'
            >
              <option value='Draft'>Brouillon</option>
              <option value='Scheduled'>Programmé</option>
            </select>
          </div>

          {/* Actions */}
          <div className='flex gap-2 pt-4'>
            <Button
              type='submit'
              disabled={
                creatingPost ||
                uploading ||
                Object.keys(errors).length > 0 ||
                !postData.title ||
                !postData.content ||
                (canCreatePost ? !canCreatePost.canUse : false)
              }
              className='flex-1'
            >
              {creatingPost ? 'Création...' : 'Créer le post'}
            </Button>

            <Button
              type='button'
              variant='outline'
              onClick={() => {
                setPostData({
                  title: '',
                  content: '',
                  imageUrl: '',
                  tags: [],
                  targetPlatforms: [],
                  status: 'Draft',
                })
                setErrors({})
                setSelectedFile(null)
              }}
            >
              Réinitialiser
            </Button>
          </div>

          {/* Informations de sécurité */}
          <div className='text-xs text-muted-foreground space-y-1 border-t pt-4'>
            <p>🔒 Toutes les données sont validées et sécurisées</p>
            <p>⏱️ Rate limiting appliqué selon votre plan</p>
            <p>🛡️ Headers de sécurité inclus automatiquement</p>
            <p>🔄 Retry automatique en cas d'erreur réseau</p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

/**
 * Composant de liste des posts avec pagination sécurisée
 */
export function SecurePostsList() {
  const [params, setParams] = useState({
    page: 1,
    pageSize: 10,
    status: 'All' as const,
  })

  const { data: posts, loading, error, refetch } = usePosts(params)

  const handlePageChange = (newPage: number) => {
    setParams(prev => ({ ...prev, page: newPage }))
  }

  const handleStatusFilter = (status: string) => {
    setParams(prev => ({ ...prev, status: status as any, page: 1 }))
  }

  if (loading) {
    return (
      <Card>
        <CardContent className='p-6'>
          <div className='animate-pulse space-y-4'>
            <div className='h-4 bg-gray-200 rounded w-3/4'></div>
            <div className='h-4 bg-gray-200 rounded w-1/2'></div>
            <div className='h-4 bg-gray-200 rounded w-5/6'></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className='p-6'>
          <div className='text-center space-y-4'>
            <p className='text-red-500'>Erreur: {error}</p>
            <Button onClick={refetch} variant='outline'>
              Réessayer
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className='space-y-4'>
      {/* Filtres */}
      <Card>
        <CardContent className='p-4'>
          <div className='flex gap-2 flex-wrap'>
            {['All', 'Draft', 'Scheduled', 'Published', 'Failed'].map(
              status => (
                <Button
                  key={status}
                  variant={params.status === status ? 'default' : 'outline'}
                  size='sm'
                  onClick={() => handleStatusFilter(status)}
                >
                  {status}
                </Button>
              )
            )}
          </div>
        </CardContent>
      </Card>

      {/* Liste des posts */}
      <div className='grid gap-4'>
        {posts?.items.map(post => (
          <Card key={post.id}>
            <CardContent className='p-4'>
              <div className='flex justify-between items-start'>
                <div className='space-y-2'>
                  <h3 className='font-semibold'>{post.title}</h3>
                  <p className='text-sm text-muted-foreground line-clamp-2'>
                    {post.content}
                  </p>
                  <div className='flex gap-2'>
                    <Badge variant='outline'>{post.status}</Badge>
                    {post.tags.map(tag => (
                      <Badge key={tag} variant='secondary' className='text-xs'>
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className='text-xs text-muted-foreground'>
                  {new Date(post.createdAt).toLocaleDateString()}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {posts && posts.totalPages > 1 && (
        <Card>
          <CardContent className='p-4'>
            <div className='flex justify-between items-center'>
              <Button
                variant='outline'
                disabled={!posts.hasPrevious}
                onClick={() => handlePageChange(params.page - 1)}
              >
                Précédent
              </Button>

              <span className='text-sm text-muted-foreground'>
                Page {posts.currentPage} sur {posts.totalPages}(
                {posts.totalItems} posts)
              </span>

              <Button
                variant='outline'
                disabled={!posts.hasNext}
                onClick={() => handlePageChange(params.page + 1)}
              >
                Suivant
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
