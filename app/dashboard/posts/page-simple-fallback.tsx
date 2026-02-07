'use client'

import React, { useState, useEffect } from 'react'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { PageWrapper } from '@/components/dashboard/page-wrapper'
import {
  Plus,
  Search, 
  Calendar,
  Eye,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Info
} from 'lucide-react'

import { PostDto, PostState } from '@/types/posts'

// Données de démo pour éviter le loading infini
const DEMO_POSTS: PostDto[] = [
  {
    id: '1',
    content: 'Découvrez notre nouvelle approche du marketing digital qui révolutionne la façon dont nous connectons avec notre audience. Stratégies innovantes et résultats exceptionnels.',
    title: 'Nouvelle campagne marketing digital',
    state: 'Published' as PostState,
    platforms: ['Facebook', 'LinkedIn'],
    mediaFiles: [],
    tags: ['marketing', 'digital'],
    priority: 1,
    requiresApproval: false,
    createdAt: '2024-01-15T14:30:00Z',
    updatedAt: '2024-01-15T14:30:00Z',
    scheduledFor: '2024-01-15T14:30:00Z',
    publishedAt: '2024-01-15T14:30:00Z',
    createdBy: 'user-1',
  },
  {
    id: '2',
    content: "Explorez les dernières tendances qui façonnent l'industrie du marketing de contenu cette année. Des insights précieux pour votre stratégie.",
    title: 'Les tendances du content marketing 2024',
    state: 'Scheduled' as PostState,
    platforms: ['Twitter', 'Instagram'],
    mediaFiles: [],
    tags: ['marketing', 'tendances'],
    priority: 2,
    requiresApproval: false,
    createdAt: '2024-01-20T16:00:00Z',
    updatedAt: '2024-01-20T16:00:00Z',
    scheduledFor: '2024-01-20T16:00:00Z',
    createdBy: 'user-1',
  },
  {
    id: '3',
    content: 'Comment optimiser vos contenus sociaux pour le référencement naturel et maximiser votre visibilité en ligne.',
    title: 'Guide SEO pour les réseaux sociaux',
    state: 'Draft' as PostState,
    platforms: ['LinkedIn'],
    mediaFiles: [],
    tags: ['seo', 'sociaux'],
    priority: 3,
    requiresApproval: true,
    createdAt: '2024-01-25T10:00:00Z',
    updatedAt: '2024-01-25T10:00:00Z',
    createdBy: 'user-1',
  },
  {
    id: '4',
    content: "Rejoignez-nous pour notre événement exclusif ! Découvrez nos nouveaux services et rencontrez notre équipe d'experts.",
    title: 'Événement exclusif - Portes ouvertes',
    state: 'Failed' as PostState,
    platforms: ['Facebook', 'Instagram'],
    mediaFiles: [],
    tags: ['événement'],
    priority: 1,
    requiresApproval: false,
    createdAt: '2024-01-18T12:00:00Z',
    updatedAt: '2024-01-18T12:00:00Z',
    scheduledFor: '2024-01-18T12:00:00Z',
    createdBy: 'user-1',
  },
]

const statusConfig = {
  Draft: { 
    label: 'Brouillon', 
    color: 'bg-gray-100 text-gray-800', 
    icon: FileText 
  },
  Scheduled: { 
    label: 'Planifié', 
    color: 'bg-blue-100 text-blue-800', 
    icon: Clock 
  },
  Published: { 
    label: 'Publié', 
    color: 'bg-green-100 text-green-800', 
    icon: CheckCircle 
  },
  Failed: { 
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

export default function PostsPageSimpleFallback() {
  const { t } = useGlobalLocale()
  const [posts, setPosts] = useState<PostDto[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  // Chargement des données de démo avec un délai simulé
  useEffect(() => {
    console.log('[PostsSimpleFallback] Début du chargement des données de démo')
    
    const loadDemoData = async () => {
      // Simuler un délai de chargement
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      console.log('[PostsSimpleFallback] Données de démo chargées')
      setPosts(DEMO_POSTS)
      setLoading(false)
    }

    loadDemoData()
  }, [])

  // Filtrage des posts
  const filteredPosts = posts.filter(post => {
    const matchesSearch = (post.title?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
                         post.content.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || post.state === filterStatus
    return matchesSearch && matchesStatus
  })

  const handleCreatePost = () => {
    console.log('[PostsSimpleFallback] Création d\'un nouveau post')
    // Ici vous pouvez ajouter la logique de création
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
            <p className="text-sm text-gray-400 mt-2">
              Chargement des données de démo...
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <PageWrapper
      title={t('posts.title', 'Posts')}
      subtitle={t('posts.subtitle', 'Gérez vos publications sur les réseaux sociaux')}
      headerActions={
        <Button onClick={handleCreatePost} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          {t('posts.new_post', 'Nouveau post')}
        </Button>
      }
    >
      {/* Message de démo */}
      <Card className="mb-6 border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-blue-700">
            <Info className="h-5 w-5" />
            <span className="text-sm font-medium">
              Mode démonstration - Données d'exemple affichées
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {Object.entries(statusConfig).map(([status, config]) => {
          const count = posts.filter(p => p.state === status).length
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
      <Card className="mb-6">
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
            <div className="flex items-center gap-2">
              <label htmlFor="status-filter" className="text-sm font-medium text-gray-700">
                Statut:
              </label>
              <select
                id="status-filter"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Tous les statuts</option>
                {Object.entries(statusConfig).map(([status, config]) => (
                  <option key={status} value={status}>{config.label}</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste des posts */}
      <div className="space-y-4">
        {filteredPosts.map((post) => (
          <Card key={post.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg mb-2">{post.title}</CardTitle>
                  <p className="text-gray-600 text-sm mb-3">{post.content}</p>
                  
                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {post.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  
                  {/* Plateformes */}
                  <div className="flex gap-2 mb-3">
                    {post.platforms.map((platform) => (
                      <Badge 
                        key={platform} 
                        className={`${platformColors[platform]} text-white text-xs`}
                      >
                        {platform}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                {/* Statut */}
                <Badge className={`${statusConfig[post.state]?.color} text-xs`}>
                  {statusConfig[post.state]?.label}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center gap-4">
                  <span>Priorité: {post.priority}</span>
                  {post.requiresApproval && (
                    <Badge variant="outline" className="text-xs">
                      Approbation requise
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(post.createdAt).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </PageWrapper>
  )
}
