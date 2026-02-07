'use client'

import React, { useState, useEffect } from 'react'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Plus, 
  Search, 
  Calendar, 
  Edit, 
  Trash2, 
  Eye,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react'

interface Post {
  id: string
  title: string
  content: string
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'FAILED'
  platforms: string[]
  scheduledAt: string
  createdAt: string
}

const DEMO_POSTS: Post[] = [
  {
    id: '1',
    title: 'Nouvelle campagne marketing digital',
    content: 'Découvrez notre nouvelle approche du marketing digital qui révolutionne la façon dont nous connectons avec notre audience. Stratégies innovantes et résultats exceptionnels.',
    status: 'PUBLISHED',
    platforms: ['Facebook', 'LinkedIn'],
    scheduledAt: '2024-01-15T14:30:00Z',
    createdAt: '2024-01-10T09:00:00Z',
  },
  {
    id: '2',
    title: 'Les tendances du content marketing 2024',
    content: 'Explorez les dernières tendances qui façonnent l\'industrie du marketing de contenu cette année. Des insights précieux pour votre stratégie.',
    status: 'SCHEDULED',
    platforms: ['Twitter', 'Instagram'],
    scheduledAt: '2024-01-20T16:00:00Z',
    createdAt: '2024-01-12T11:30:00Z',
  },
  {
    id: '3',
    title: 'Guide SEO pour les réseaux sociaux',
    content: 'Comment optimiser vos contenus sociaux pour le référencement naturel et maximiser votre visibilité en ligne.',
    status: 'DRAFT',
    platforms: ['LinkedIn'],
    scheduledAt: '2024-01-25T10:00:00Z',
    createdAt: '2024-01-14T15:45:00Z',
  },
  {
    id: '4',
    title: 'Événement exclusif - Portes ouvertes',
    content: 'Rejoignez-nous pour notre événement exclusif ! Découvrez nos nouveaux services et rencontrez notre équipe d\'experts.',
    status: 'FAILED',
    platforms: ['Facebook', 'Instagram'],
    scheduledAt: '2024-01-18T12:00:00Z',
    createdAt: '2024-01-13T16:20:00Z',
  },
]

const statusConfig = {
  DRAFT: { 
    label: 'Brouillon', 
    color: 'bg-gray-100 text-gray-800', 
    icon: FileText 
  },
  SCHEDULED: { 
    label: 'Planifié', 
    color: 'bg-blue-100 text-blue-800', 
    icon: Clock 
  },
  PUBLISHED: { 
    label: 'Publié', 
    color: 'bg-green-100 text-green-800', 
    icon: CheckCircle 
  },
  FAILED: { 
    label: 'Échec', 
    color: 'bg-red-100 text-red-800', 
    icon: AlertCircle 
  },
}

const platformColors: { [key: string]: string } = {
  Facebook: 'bg-blue-500',
  LinkedIn: 'bg-blue-700',
  Twitter: 'bg-sky-500',
  Instagram: 'bg-pink-500',
}

export default function PostsPageSimple() {
  const { t } = useGlobalLocale()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  // Simulation de chargement des données
  useEffect(() => {
    console.log('[PostsSimple] Initialisation de la page posts...')
    
    const loadData = () => {
      console.log('[PostsSimple] Chargement des données de démonstration')
      
      // Simulation d'un délai de chargement
      setTimeout(() => {
        setPosts(DEMO_POSTS)
        setLoading(false)
        console.log('[PostsSimple] Données chargées:', DEMO_POSTS.length, 'posts')
      }, 1500) // 1.5 secondes pour voir le loading
    }

    loadData()
  }, [])

  // Filtrage des posts
  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || post.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const handleCreatePost = () => {
    console.log('[PostsSimple] Création d\'un nouveau post')
    // TODO: Ouvrir modal de création
  }

  const handleEditPost = (postId: string) => {
    console.log('[PostsSimple] Édition du post:', postId)
    // TODO: Ouvrir modal d'édition
  }

  const handleDeletePost = (postId: string) => {
    console.log('[PostsSimple] Suppression du post:', postId)
    setPosts(posts.filter(p => p.id !== postId))
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {t('common.loading', 'Chargement...')}
            </h3>
            <p className="text-gray-500">
              {t('posts.loading_message', 'Récupération de vos publications')}
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {t('posts.title', 'Posts')}
          </h1>
          <p className="text-gray-500 mt-1">
            {t('posts.subtitle', 'Gérez vos publications sur les réseaux sociaux')}
          </p>
        </div>
        <Button onClick={handleCreatePost} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          {t('posts.new_post', 'Nouveau post')}
        </Button>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(statusConfig).map(([status, config]) => {
          const count = posts.filter(p => p.status === status).length
          const Icon = config.icon
          
          return (
            <Card key={status} className="p-4">
              <div className="flex items-center space-x-2">
                <Icon className="h-5 w-5 text-gray-500" />
                <div>
                  <div className="text-2xl font-bold">{count}</div>
                  <div className="text-sm text-gray-500">{config.label}</div>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Filtres */}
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
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">{t('posts.all_status', 'Tous les statuts')}</option>
                <option value="DRAFT">{t('posts.status.draft', 'Brouillon')}</option>
                <option value="SCHEDULED">{t('posts.status.scheduled', 'Planifié')}</option>
                <option value="PUBLISHED">{t('posts.status.published', 'Publié')}</option>
                <option value="FAILED">{t('posts.status.failed', 'Échec')}</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste des posts */}
      {filteredPosts.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {t('posts.no_posts', 'Aucun post trouvé')}
            </h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || filterStatus !== 'all'
                ? t('posts.no_posts_filter', 'Aucun post ne correspond à vos critères')
                : t('posts.no_posts_create', 'Commencez par créer votre premier post')
              }
            </p>
            {(!searchTerm && filterStatus === 'all') && (
              <Button onClick={handleCreatePost}>
                <Plus className="h-4 w-4 mr-2" />
                {t('posts.create_first', 'Créer mon premier post')}
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => {
            const statusInfo = statusConfig[post.status]
            const StatusIcon = statusInfo.icon
            
            return (
              <Card key={post.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg line-clamp-2 mb-2">
                        {post.title}
                      </CardTitle>
                      <Badge className={statusInfo.color} variant="secondary">
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {statusInfo.label}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {post.content}
                  </p>
                  
                  {/* Plateformes */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {post.platforms.map((platform) => (
                      <Badge
                        key={platform}
                        variant="outline"
                        className="text-xs"
                      >
                        {platform}
                      </Badge>
                    ))}
                  </div>
                  
                  {/* Date */}
                  <div className="flex items-center text-xs text-gray-500 mb-4">
                    <Calendar className="h-3 w-3 mr-1" />
                    {new Date(post.scheduledAt).toLocaleDateString()}
                  </div>
                  
                  {/* Actions */}
                  <div className="flex justify-end space-x-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleEditPost(post.id)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDeletePost(post.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Message informatif */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-blue-700">
            <Eye className="h-5 w-5" />
            <span className="text-sm">
              {t('posts.demo_notice', 'Cette page utilise des données de démonstration. Dans un environnement de production, les données seraient récupérées depuis votre API.')}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
