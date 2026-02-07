'use client'

import React, { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { PostModal } from '@/components/dashboard/post-modal-new'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Calendar,
  Eye,
  MoreHorizontal,
  FileText,
  Globe,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  CheckCircle,
  Clock,
  X,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/components/ui/use-toast'

interface Post {
  id: string
  title: string
  content: string
  excerpt?: string
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'FAILED'
  platforms: string[]
  scheduledAt: string
  createdAt: string
  updatedAt: string
  author?: {
    name: string
    avatar: string
  }
}

const statusConfig = {
  DRAFT: { label: 'Brouillon', color: 'bg-gray-100 text-gray-800', icon: FileText },
  SCHEDULED: { label: 'Planifié', color: 'bg-blue-100 text-blue-800', icon: Clock },
  PUBLISHED: { label: 'Publié', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  FAILED: { label: 'Échec', color: 'bg-red-100 text-red-800', icon: AlertCircle },
}

const platformConfig = {
  facebook: { label: 'Facebook', color: 'bg-blue-500' },
  twitter: { label: 'Twitter', color: 'bg-sky-500' },
  linkedin: { label: 'LinkedIn', color: 'bg-blue-700' },
  instagram: { label: 'Instagram', color: 'bg-pink-500' },
}

export default function PostsPageFixed() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { t } = useGlobalLocale()
  const { toast } = useToast()
  
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const [posts, setPosts] = useState<Post[]>([])
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  // Données de démonstration au cas où l'API ne fonctionne pas
  const mockPosts: Post[] = [
    {
      id: '1',
      title: 'Nouvelle campagne de marketing digital',
      content: 'Découvrez notre nouvelle approche du marketing digital qui révolutionne...',
      excerpt: 'Révolutionnez votre stratégie marketing avec nos nouveaux outils.',
      status: 'PUBLISHED',
      platforms: ['facebook', 'linkedin'],
      scheduledAt: '2024-01-15T14:30:00Z',
      createdAt: '2024-01-10T09:00:00Z',
      updatedAt: '2024-01-15T14:30:00Z',
      author: {
        name: 'Marie Dubois',
        avatar: '/avatars/marie.jpg'
      }
    },
    {
      id: '2',
      title: 'Les tendances du content marketing en 2024',
      content: 'Explorez les dernières tendances qui façonnent l\'industrie du marketing de contenu...',
      excerpt: 'Un aperçu des stratégies gagnantes pour cette année.',
      status: 'SCHEDULED',
      platforms: ['twitter', 'linkedin'],
      scheduledAt: '2024-01-20T16:00:00Z',
      createdAt: '2024-01-12T11:30:00Z',
      updatedAt: '2024-01-12T11:30:00Z',
    },
    {
      id: '3',
      title: 'Guide complet: SEO et réseaux sociaux',
      content: 'Comment optimiser vos contenus sociaux pour le référencement naturel...',
      excerpt: 'Maximisez votre visibilité grâce au SEO social.',
      status: 'DRAFT',
      platforms: ['facebook', 'instagram'],
      scheduledAt: '2024-01-25T10:00:00Z',
      createdAt: '2024-01-14T15:45:00Z',
      updatedAt: '2024-01-14T15:45:00Z',
    },
  ]

  useEffect(() => {
    if (status === 'loading') return
    
    if (!session) {
      console.log('[Posts] Aucune session détectée, redirection vers login')
      router.push('/login')
      return
    }
    
    fetchPosts()
  }, [session, status, router])

  useEffect(() => {
    filterPosts()
  }, [posts, searchTerm, statusFilter])

  const fetchPosts = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log('[Posts] Tentative de récupération des posts depuis l\'API...')
      
      const response = await fetch('/api/posts')
      
      if (response.ok) {
        const data = await response.json()
        const postsArray = data.posts || []
        
        console.log('[Posts] Posts récupérés depuis l\'API:', postsArray.length)
        setPosts(postsArray)
        
        if (postsArray.length === 0) {
          console.log('[Posts] Aucun post trouvé, utilisation des données de démonstration')
          setPosts(mockPosts)
        }
      } else {
        console.error('[Posts] Erreur API:', response.status, response.statusText)
        setError(`Erreur API: ${response.statusText}`)
        
        // Utiliser les données de démonstration en cas d'erreur API
        console.log('[Posts] Utilisation des données de démonstration')
        setPosts(mockPosts)
        
        toast({
          title: t('common.warning', 'Attention'),
          description: t('posts.api_error_fallback', 'Impossible de charger les posts depuis l\'API, données de démonstration utilisées'),
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('[Posts] Erreur lors du chargement des posts:', error)
      setError('Erreur de connexion')
      
      // Utiliser les données de démonstration en cas d'erreur
      console.log('[Posts] Utilisation des données de démonstration après erreur')
      setPosts(mockPosts)
      
      toast({
        title: t('common.error', 'Erreur'),
        description: t('posts.connection_error', 'Erreur de connexion, données de démonstration utilisées'),
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const filterPosts = () => {
    if (!Array.isArray(posts)) {
      console.warn('[Posts] posts n\'est pas un tableau:', posts)
      setFilteredPosts([])
      return
    }

    let filtered = posts

    // Filtrer par terme de recherche
    if (searchTerm) {
      filtered = filtered.filter(post =>
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.content.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filtrer par statut
    if (statusFilter !== 'all') {
      filtered = filtered.filter(post => post.status === statusFilter.toUpperCase())
    }

    setFilteredPosts(filtered)
  }

  const handleEditPost = (post: Post) => {
    setSelectedPost(post)
    setIsPostModalOpen(true)
  }

  const handleDeletePost = async (postId: string) => {
    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setPosts(posts.filter(p => p.id !== postId))
        toast({
          title: t('common.success', 'Succès'),
          description: t('posts.delete_success', 'Post supprimé avec succès'),
        })
      } else {
        toast({
          title: t('common.error', 'Erreur'),
          description: t('posts.delete_error', 'Erreur lors de la suppression'),
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      toast({
        title: t('common.error', 'Erreur'),
        description: t('posts.delete_error', 'Erreur lors de la suppression'),
        variant: 'destructive',
      })
    }
  }

  const handleNewPost = () => {
    setSelectedPost(null)
    setIsPostModalOpen(true)
  }

  const handleRetry = () => {
    fetchPosts()
  }

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>{t('common.loading', 'Chargement...')}</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-4" />
          <p>{t('auth.required', 'Connexion requise')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {t('navigation.posts', 'Posts')}
          </h1>
          <p className="text-gray-500 mt-1">
            {t('posts.subtitle', 'Gérez vos publications sur les réseaux sociaux')}
          </p>
        </div>
        <Button onClick={handleNewPost} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          {t('posts.new_post', 'Nouveau post')}
        </Button>
      </div>

      {/* Filtres et recherche */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder={t('posts.search_placeholder', 'Rechercher des posts...')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="sm:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">{t('posts.all_status', 'Tous les statuts')}</option>
                <option value="draft">{t('posts.status.draft', 'Brouillon')}</option>
                <option value="scheduled">{t('posts.status.scheduled', 'Planifié')}</option>
                <option value="published">{t('posts.status.published', 'Publié')}</option>
                <option value="failed">{t('posts.status.failed', 'Échec')}</option>
              </select>
            </div>
            {error && (
              <Button onClick={handleRetry} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                {t('common.retry', 'Réessayer')}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Message d'erreur si nécessaire */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-red-700">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Liste des posts */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {t('posts.no_posts', 'Aucun post trouvé')}
            </h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || statusFilter !== 'all'
                ? t('posts.no_posts_filter', 'Aucun post ne correspond à vos critères')
                : t('posts.no_posts_create', 'Commencez par créer votre premier post')
              }
            </p>
            {(!searchTerm && statusFilter === 'all') && (
              <Button onClick={handleNewPost}>
                <Plus className="h-4 w-4 mr-2" />
                {t('posts.create_first', 'Créer mon premier post')}
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => {
            const StatusIcon = statusConfig[post.status].icon
            
            return (
              <Card key={post.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg line-clamp-2">
                        {post.title}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge
                          className={statusConfig[post.status].color}
                          variant="secondary"
                        >
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {statusConfig[post.status].label}
                        </Badge>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditPost(post)}>
                          <Edit className="h-4 w-4 mr-2" />
                          {t('common.edit', 'Modifier')}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDeletePost(post.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          {t('common.delete', 'Supprimer')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {post.excerpt || post.content}
                  </p>
                  
                  {post.platforms && post.platforms.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {post.platforms.map((platform) => (
                        <Badge
                          key={platform}
                          variant="outline"
                          className="text-xs"
                        >
                          {platformConfig[platform as keyof typeof platformConfig]?.label || platform}
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-center text-xs text-gray-500">
                    <Calendar className="h-3 w-3 mr-1" />
                    {new Date(post.scheduledAt).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Modal de création/édition */}
      <PostModal
        isOpen={isPostModalOpen}
        onClose={() => {
          setIsPostModalOpen(false)
          setSelectedPost(null)
        }}
        post={selectedPost}
        onSave={(savedPost) => {
          if (selectedPost) {
            // Mise à jour
            setPosts(posts.map(p => p.id === savedPost.id ? savedPost : p))
          } else {
            // Création
            setPosts([savedPost, ...posts])
          }
          setIsPostModalOpen(false)
          setSelectedPost(null)
        }}
      />
    </div>
  )
}
