'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { PostModal } from '@/components/dashboard/post-modal-new'
import { PostViewer } from '@/components/dashboard/post-viewer'
import { useScheduleApi } from '@/hooks/useScheduleApi'
import { ScheduledPostDto } from '@/types/schedule'
import { Loader2 } from 'lucide-react'
import {
  Clock,
  Calendar,
  Plus,
  Search,
  Filter,
  Grid3X3,
  List,
  MoreVertical,
  Copy,
  Pause,
  Trash2,
  Eye,
  Users,
  TrendingUp,
  BarChart3,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  Target,
  Globe,
  RefreshCw,
  Settings,
  Play,
  StopCircle,
  Zap,
  Star,
  Lightbulb,
  MessageSquare,
  Share2,
  Heart,
  MessageCircle,
  ChevronDown,
  Edit,
} from 'lucide-react'

export default function SchedulePage() {
  // ==================== INTÉGRATION API ====================
  
  const {
    // Données
    posts,
    stats,
    loading,
    refreshing,
    actionLoading,
    pagination,
    error,
    viewMode,
    searchTerm,
    filters,
    
    // Actions
    loadPosts,
    refreshData,
    publishPost,
    pausePost,
    resumePost,
    reschedulePost,
    duplicatePost,
    deletePost,
    updateSearch,
    updateFilters,
    setViewMode,
    goToPage,
    clearError
  } = useScheduleApi({
    autoRefresh: true,
    refreshInterval: 30000,
    pageSize: 12
  })

  // ==================== DONNÉES DE FALLBACK ====================
  
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPostDto[]>([
    {
      id: 'fallback-1',
      title: 'Stratégies marketing 2025',
      content:
        '🚀 Découvrez les tendances marketing qui vont dominer 2025 !\n\n✨ Intelligence artificielle\n📱 Social commerce\n🎯 Personnalisation avancée\n\n#Marketing2025 #IA #Tendances',
      platform: ['LinkedIn', 'Twitter'],
      scheduledAt: '2025-08-03T14:00:00Z',
      status: 'scheduled',
      tags: ['marketing', 'tendances', 'IA'],
      createdAt: '2025-08-01T10:00:00Z',
    },
    {
      id: '2',
      title: 'Nouvelles fonctionnalités produit',
      content:
        '🎉 Découvrez nos dernières innovations !\n\n✅ Interface redesignée\n🔧 Nouvelles intégrations\n📊 Analytics avancés\n\nEssayez dès maintenant 👇\n\n#Innovation #Produit #Tech',
      platform: ['Facebook', 'Instagram'],
      scheduledAt: '2025-08-03T16:30:00Z',
      status: 'scheduled',
      tags: ['produit', 'innovation', 'tech'],
      createdAt: '2025-08-01T14:30:00Z',
    },
    {
      id: '3',
      title: 'Success story client',
      content:
        '⭐ TÉMOIGNAGE CLIENT ⭐\n\n"Grâce à cette solution, notre productivité a augmenté de 300% !"\n\n👤 - Sarah L., Directrice Marketing\n\n🚀 Et vous, prêt à transformer votre business ?\n\n#Témoignage #Succès #Productivité',
      platform: ['LinkedIn'],
      scheduledAt: '2025-08-02T09:00:00Z',
      status: 'published',
      engagement: {
        views: 2450,
        likes: 89,
        shares: 23,
        comments: 12,
      },
      tags: ['témoignage', 'client', 'succès'],
      createdAt: '2025-08-01T16:00:00Z',
    },
    {
      id: '4',
      title: 'Tips productivité',
      content:
        '💡 5 TIPS pour être plus productif au travail\n\n1️⃣ Planifiez votre journée la veille\n2️⃣ Utilisez la technique Pomodoro\n3️⃣ Éliminez les distractions\n4️⃣ Prenez des pauses régulières\n5️⃣ Automatisez les tâches répétitives\n\n#Productivité #Tips #Travail',
      platform: ['Instagram', 'TikTok'],
      scheduledAt: '2025-08-04T11:15:00Z',
      status: 'draft',
      tags: ['productivité', 'tips', 'travail'],
      createdAt: '2025-08-02T08:30:00Z',
    },
    {
      id: '5',
      title: 'Behind the scenes',
      content:
        "🎬 DANS LES COULISSES de notre équipe !\n\n👥 Rencontrez nos développeurs passionnés\n☕ L'ambiance startup au quotidien\n🚀 Innovation et créativité en action\n\n❤️ Merci de nous suivre dans cette aventure !\n\n#BehindTheScenes #Équipe #Innovation",
      platform: ['Instagram', 'Facebook'],
      scheduledAt: '2025-08-02T18:00:00Z',
      status: 'failed',
      tags: ['équipe', 'coulisses', 'culture'],
      createdAt: '2025-08-01T12:00:00Z',
    },
  ])

  // ==================== CALCULS DES DONNÉES ====================
  
  // Utiliser les données de l'API ou fallback vers les données locales
  const displayPosts = useMemo(() => {
    return posts.length > 0 ? posts : scheduledPosts
  }, [posts, scheduledPosts])

  // Statistiques à afficher (API ou valeurs par défaut)
  const displayStats = useMemo(() => {
    return stats || {
      scheduled: displayPosts.filter(p => p.status === 'scheduled').length,
      published: displayPosts.filter(p => p.status === 'published').length,
      totalEngagement: displayPosts.reduce((acc, p) => acc + (p.engagement?.views || 0), 0),
      estimatedReach: 12500
    }
  }, [stats, displayPosts])

  // ==================== FILTRES LOCAUX (UI) ====================
  
  const [localSearchTerm, setLocalSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [platformFilter, setPlatformFilter] = useState<string>('all')
  
  // ==================== ÉTAT LOCAL (UI UNIQUEMENT) ====================
  
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState<ScheduledPostDto | null>(null)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [isPostViewerOpen, setIsPostViewerOpen] = useState(false)
  const [postToView, setPostToView] = useState<ScheduledPostDto | null>(null)

  // ==================== SYNCHRONISATION API ====================
  
  // Synchroniser la recherche avec l'API (debounced)
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      updateSearch(localSearchTerm)
    }, 300)
    
    return () => clearTimeout(debounceTimer)
  }, [localSearchTerm, updateSearch])
  
  // Synchroniser les filtres avec l'API
  useEffect(() => {
    updateFilters({
      status: statusFilter === 'all' ? undefined : [statusFilter as any],
      platforms: platformFilter === 'all' ? undefined : [platformFilter as any]
    })
  }, [statusFilter, platformFilter, updateFilters])

  // ==================== FILTRAGE DES POSTS ====================
  
  // Utiliser les posts de l'API ou filtrage local en fallback
  const filteredPosts = useMemo(() => {
    const postsToFilter = displayPosts
    
    return postsToFilter.filter(post => {
      const matchesSearch =
        post.title.toLowerCase().includes(localSearchTerm.toLowerCase()) ||
        post.content.toLowerCase().includes(localSearchTerm.toLowerCase()) ||
        post.tags.some(tag =>
          tag.toLowerCase().includes(localSearchTerm.toLowerCase())
        )

      const matchesStatus = statusFilter === 'all' || post.status === statusFilter
      const matchesPlatform =
        platformFilter === 'all' || post.platform.includes(platformFilter)

      return matchesSearch && matchesStatus && matchesPlatform
    })
  }, [displayPosts, localSearchTerm, statusFilter, platformFilter])

  // Fonctions de gestion
  const handleCreatePost = () => {
    setSelectedPost(null)
    setIsPostModalOpen(true)
  }

  // ==================== HANDLERS (INTÉGRATION API) ====================
  
  const handleEditPost = (post: ScheduledPostDto) => {
    setSelectedPost(post)
    setIsPostModalOpen(true)
    setActiveDropdown(null)
  }

  const handleDeletePost = async (postId: string) => {
    try {
      await deletePost(postId)
      setActiveDropdown(null)
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      // Fallback local si l'API n'est pas disponible
      setScheduledPosts(posts => posts.filter(p => p.id !== postId))
      setActiveDropdown(null)
    }
  }

  const handleDuplicatePost = async (post: ScheduledPostDto) => {
    try {
      await duplicatePost(post.id)
      setActiveDropdown(null)
    } catch (error) {
      console.error('Erreur lors de la duplication:', error)
      // Fallback local si l'API n'est pas disponible
      const duplicatedPost: ScheduledPostDto = {
        ...post,
        id: `copy-${Date.now()}`,
        title: `${post.title} - Copie`,
        status: 'draft',
        createdAt: new Date().toISOString(),
      }
      setScheduledPosts(posts => [...posts, duplicatedPost])
      setActiveDropdown(null)
    }
  }

  const handlePausePost = async (postId: string) => {
    try {
      const post = displayPosts.find(p => p.id === postId)
      if (post?.status === 'paused') {
        await resumePost(postId)
      } else {
        await pausePost(postId)
      }
      setActiveDropdown(null)
    } catch (error) {
      console.error('Erreur lors de la pause/reprise:', error)
      // Fallback local si l'API n'est pas disponible
      setScheduledPosts(posts =>
        posts.map(p =>
          p.id === postId
            ? {
                ...p,
                status: p.status === 'paused' ? 'scheduled' : ('paused' as any),
              }
            : p
        )
      )
      setActiveDropdown(null)
    }
  }

  const handlePublishPost = async (postId: string) => {
    try {
      await publishPost(postId)
      setActiveDropdown(null)
    } catch (error) {
      console.error('Erreur lors de la publication:', error)
    }
  }

  const handleViewPost = (post: ScheduledPostDto) => {
    setPostToView(post)
    setIsPostViewerOpen(true)
    setActiveDropdown(null)
  }

  const handleRefresh = async () => {
    try {
      await refreshData()
    } catch (error) {
      console.error('Erreur lors de l\'actualisation:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'published':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'draft':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled':
        return <Clock className='w-3 h-3' />
      case 'published':
        return <CheckCircle className='w-3 h-3' />
      case 'failed':
        return <AlertCircle className='w-3 h-3' />
      case 'draft':
        return <Edit className='w-3 h-3' />
      case 'paused':
        return <Pause className='w-3 h-3' />
      default:
        return <Clock className='w-3 h-3' />
    }
  }

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'Facebook':
        return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'Instagram':
        return 'bg-pink-100 text-pink-700 border-pink-200'
      case 'Twitter':
        return 'bg-sky-100 text-sky-700 border-sky-200'
      case 'LinkedIn':
        return 'bg-indigo-100 text-indigo-700 border-indigo-200'
      case 'TikTok':
        return 'bg-black text-white border-gray-800'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = (date.getTime() - now.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 24 && diffInHours > 0) {
      return `Dans ${Math.round(diffInHours)}h`
    } else if (diffInHours < 0 && diffInHours > -24) {
      return `Il y a ${Math.round(Math.abs(diffInHours))}h`
    } else {
      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    }
  }

  // Fermer le dropdown au clic extérieur
  useEffect(() => {
    const handleClickOutside = () => setActiveDropdown(null)
    if (activeDropdown) {
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [activeDropdown])

  // ==================== GESTION DES ÉTATS ====================
  
  // Affichage d'erreur si présent
  if (error) {
    return (
      <div className='space-y-8 px-8 py-8 max-w-7xl mx-auto'>
        <Card className='border-red-200 bg-red-50'>
          <CardContent className='p-6'>
            <div className='flex items-center gap-3 text-red-800'>
              <AlertCircle className='w-5 h-5' />
              <div>
                <h3 className='font-semibold'>Erreur de chargement</h3>
                <p className='text-sm'>{error.message}</p>
                <Button
                  variant='outline'
                  className='mt-3'
                  onClick={() => {
                    clearError()
                    refreshData()
                  }}
                >
                  Réessayer
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className='space-y-8 px-8 py-8 max-w-7xl mx-auto'>
      {/* En-tête moderne */}
      <div className='bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 rounded-2xl p-8 border border-blue-100'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-4'>
            <div className='p-3 bg-blue-100 rounded-xl'>
              <Calendar className='w-8 h-8 text-blue-600' />
            </div>
            <div>
              <h1 className='text-4xl font-bold tracking-tight text-gray-900 mb-2 flex items-center gap-3'>
                Planification
                <Badge className='bg-blue-100 text-blue-700 border-blue-200 text-sm px-3 py-1'>
                  17
                </Badge>
              </h1>
              <p className='text-gray-600 text-lg max-w-2xl'>
                Gérez vos publications programmées et optimisez votre présence en ligne
              </p>
            </div>
          </div>
          <div className='flex items-center gap-3'>
            <Button 
              variant='outline' 
              className='gap-2 hover:bg-white hover:shadow-sm transition-all'
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Actualisation...' : 'Actualiser'}
            </Button>
            <Button
              className='gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all'
              onClick={handleCreatePost}
            >
              <Plus className='w-4 h-4' />
              + Nouvelle publication
            </Button>
          </div>
        </div>
      </div>

      {/* Statistiques avancées */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8'>
        <Card className='relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group'>
          <div className='absolute inset-0 bg-gradient-to-br from-blue-500/10 to-blue-600/20 group-hover:from-blue-500/15 group-hover:to-blue-600/25 transition-all'></div>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
            <CardTitle className='text-sm font-medium text-gray-600'>
              Publications programmées
            </CardTitle>
            <div className='p-2.5 bg-blue-100 rounded-xl group-hover:bg-blue-200 transition-colors'>
              <Clock className='h-5 w-5 text-blue-600' />
            </div>
          </CardHeader>
          <CardContent>
                          <div className='text-3xl font-bold text-gray-900 mb-2'>
                {displayStats.scheduled}
              </div>
            <div className='flex items-center gap-2'>
              <div className='flex items-center gap-1 text-green-600'>
                <ArrowUpRight className='w-4 h-4' />
                <span className='text-sm font-medium'>+3 cette semaine</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className='relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group'>
          <div className='absolute inset-0 bg-gradient-to-br from-green-500/10 to-green-600/20 group-hover:from-green-500/15 group-hover:to-green-600/25 transition-all'></div>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
            <CardTitle className='text-sm font-medium text-gray-600'>
              Publications réussies
            </CardTitle>
            <div className='p-2.5 bg-green-100 rounded-xl group-hover:bg-green-200 transition-colors'>
              <CheckCircle className='h-5 w-5 text-green-600' />
            </div>
          </CardHeader>
          <CardContent>
            <div className='text-3xl font-bold text-gray-900 mb-2'>
              {displayStats.published}
            </div>
            <div className='flex items-center gap-2'>
              <div className='flex items-center gap-1 text-green-600'>
                <TrendingUp className='w-4 h-4' />
                <span className='text-sm font-medium'>98.5% de réussite</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className='relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group'>
          <div className='absolute inset-0 bg-gradient-to-br from-purple-500/10 to-purple-600/20 group-hover:from-purple-500/15 group-hover:to-purple-600/25 transition-all'></div>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
            <CardTitle className='text-sm font-medium text-gray-600'>
              Engagement total
            </CardTitle>
            <div className='p-2.5 bg-purple-100 rounded-xl group-hover:bg-purple-200 transition-colors'>
              <Users className='h-5 w-5 text-purple-600' />
            </div>
          </CardHeader>
          <CardContent>
            <div className='text-3xl font-bold text-gray-900 mb-2'>
              {displayStats.totalEngagement.toLocaleString()}
            </div>
            <div className='flex items-center gap-2'>
              <div className='flex items-center gap-1 text-purple-600'>
                <BarChart3 className='w-4 h-4' />
                <span className='text-sm font-medium'>Interactions</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className='relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group'>
          <div className='absolute inset-0 bg-gradient-to-br from-orange-500/10 to-orange-600/20 group-hover:from-orange-500/15 group-hover:to-orange-600/25 transition-all'></div>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
            <CardTitle className='text-sm font-medium text-gray-600'>
              Portée estimée
            </CardTitle>
            <div className='p-2.5 bg-orange-100 rounded-xl group-hover:bg-orange-200 transition-colors'>
              <Globe className='h-5 w-5 text-orange-600' />
            </div>
          </CardHeader>
          <CardContent>
            <div className='text-3xl font-bold text-gray-900 mb-2'>
              {displayStats.estimatedReach ? (displayStats.estimatedReach / 1000).toFixed(1) + 'K' : '12.5K'}
            </div>
            <div className='flex items-center gap-2'>
              <div className='flex items-center gap-1 text-orange-600'>
                <Target className='w-4 h-4' />
                <span className='text-sm font-medium'>Audience ciblée</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions rapides */}
      <Card className='bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border-indigo-200 shadow-lg'>
        <CardContent className='p-6'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-4'>
              <div className='p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg'>
                <Zap className='w-7 h-7 text-white' />
              </div>
              <div>
                <h3 className='text-xl font-semibold text-gray-900 mb-1'>Actions rapides</h3>
                <p className='text-gray-600'>
                  Optimisez votre workflow de publication
                </p>
              </div>
            </div>
            <div className='flex items-center gap-3'>
              <Button variant='outline' size='sm' className='gap-2 hover:bg-white hover:shadow-sm transition-all border-indigo-200 text-indigo-700 hover:text-indigo-800'>
                                  <Calendar className='w-4 h-4' />
                Planifier série
              </Button>
              <Button variant='outline' size='sm' className='gap-2 hover:bg-white hover:shadow-sm transition-all border-purple-200 text-purple-700 hover:text-purple-800'>
                <Copy className='w-4 h-4' />
                Templates
              </Button>
              <Button variant='outline' size='sm' className='gap-2 hover:bg-white hover:shadow-sm transition-all border-pink-200 text-pink-700 hover:text-pink-800'>
                <Target className='w-4 h-4' />
                Campagnes
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filtres et recherche */}
      <Card className='border-0 shadow-lg'>
        <CardContent className='p-6'>
          <div className='flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between'>
            <div className='flex items-center gap-4 flex-1'>
              <div className='relative flex-1 max-w-md'>
                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                <Input
                  placeholder='🔍 Rechercher une publication...'
                  value={localSearchTerm}
                  onChange={e => setLocalSearchTerm(e.target.value)}
                  className='pl-12 h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl'
                />
              </div>

              <div className='flex items-center gap-3'>
                <div className='relative'>
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className='px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white pr-10 cursor-pointer hover:border-gray-300 transition-colors'
                    title='Filtrer par statut'
                  >
                    <option value='all'>📊 Tous les statuts</option>
                    <option value='scheduled'>⏰ Programmé</option>
                    <option value='published'>✅ Publié</option>
                    <option value='draft'>📝 Brouillon</option>
                    <option value='failed'>❌ Échec</option>
                    <option value='paused'>⏸️ En pause</option>
                  </select>
                  <ChevronDown className='absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none' />
                </div>

                <div className='relative'>
                  <select
                    value={platformFilter}
                    onChange={e => setPlatformFilter(e.target.value)}
                    className='px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white pr-10 cursor-pointer hover:border-gray-300 transition-colors'
                    title='Filtrer par plateforme'
                  >
                    <option value='all'>🌐 Toutes les plateformes</option>
                    <option value='Facebook'>📘 Facebook</option>
                    <option value='Instagram'>📷 Instagram</option>
                    <option value='Twitter'>🐦 Twitter</option>
                    <option value='LinkedIn'>💼 LinkedIn</option>
                    <option value='TikTok'>🎵 TikTok</option>
                  </select>
                  <ChevronDown className='absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none' />
                </div>
              </div>
            </div>

            <div className='flex items-center gap-2 bg-gray-50 p-1 rounded-xl'>
              <Button
                variant={viewMode === 'card' ? 'default' : 'ghost'}
                size='sm'
                onClick={() => setViewMode('card')}
                className={`rounded-lg transition-all ${
                  viewMode === 'card' 
                    ? 'bg-white shadow-sm text-blue-600' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className='w-4 h-4 grid grid-cols-2 gap-0.5'>
                  <div className='w-1.5 h-1.5 bg-current rounded-sm'></div>
                  <div className='w-1.5 h-1.5 bg-current rounded-sm'></div>
                  <div className='w-1.5 h-1.5 bg-current rounded-sm'></div>
                  <div className='w-1.5 h-1.5 bg-current rounded-sm'></div>
                </div>
                <span className='ml-2'>Cartes</span>
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size='sm'
                onClick={() => setViewMode('list')}
                className={`rounded-lg transition-all ${
                  viewMode === 'list' 
                    ? 'bg-white shadow-sm text-blue-600' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className='w-4 h-4 flex flex-col gap-0.5'>
                  <div className='w-full h-0.5 bg-current rounded-sm'></div>
                  <div className='w-full h-0.5 bg-current rounded-sm'></div>
                  <div className='w-full h-0.5 bg-current rounded-sm'></div>
                </div>
                <span className='ml-2'>Liste</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Publications programmées */}
      {viewMode === 'card' ? (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {filteredPosts.map(post => (
            <Card
              key={post.id}
              className='relative overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-lg hover:-translate-y-1'
            >
              {/* Indicateur de statut coloré en haut */}
              <div className={`absolute top-0 left-0 right-0 h-1 ${
                post.status === 'scheduled' ? 'bg-blue-500' :
                post.status === 'published' ? 'bg-green-500' :
                post.status === 'failed' ? 'bg-red-500' :
                post.status === 'draft' ? 'bg-gray-500' :
                'bg-yellow-500'
              }`}></div>

              <div className='absolute top-4 right-4 z-10'>
                <div className='relative'>
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={e => {
                      e.stopPropagation()
                      setActiveDropdown(
                        activeDropdown === post.id ? null : post.id
                      )
                    }}
                    className='h-8 w-8 p-0 hover:bg-gray-100 rounded-lg transition-colors'
                  >
                    <MoreVertical className='w-4 h-4' />
                  </Button>
                  {activeDropdown === post.id && (
                    <div className='absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-200 z-20'>
                      <div className='py-1'>
                        <button
                          onClick={() => handleEditPost(post)}
                          className='flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors'
                        >
                          <Edit className='w-4 h-4 mr-2' />
                          Modifier
                        </button>
                        <button
                          onClick={() => handleDuplicatePost(post)}
                          className='flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors'
                        >
                          <Copy className='w-4 h-4 mr-2' />
                          Dupliquer
                        </button>
                        {/* Visualiser - seulement pour les posts programmés et publiés */}
                        {(post.status === 'scheduled' || post.status === 'published') && (
                          <button
                            onClick={() => handleViewPost(post)}
                            className='flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors'
                          >
                            <Eye className='w-4 h-4 mr-2' />
                            Visualiser
                          </button>
                        )}
                        {/* Mettre en pause - seulement pour les posts programmés */}
                        {post.status === 'scheduled' && (
                          <button
                            onClick={() => handlePausePost(post.id)}
                            className='flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors'
                          >
                            <Pause className='w-4 h-4 mr-2' />
                            Mettre en pause
                          </button>
                        )}
                        <button
                          onClick={() => handleDeletePost(post.id)}
                          className='flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors'
                        >
                          <Trash2 className='w-4 h-4 mr-2' />
                          Supprimer
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <CardHeader className='pb-3 pt-6'>
                <div className='flex items-start justify-between mb-3'>
                  <div className='flex items-center gap-2'>
                    <div
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border-2 ${getStatusColor(post.status)}`}
                    >
                      {getStatusIcon(post.status)}
                      {post.status === 'scheduled'
                        ? 'Programmé'
                        : post.status === 'published'
                          ? 'Publié'
                          : post.status === 'failed'
                            ? 'Échec'
                            : post.status === 'draft'
                              ? 'Brouillon'
                              : 'En pause'}
                    </div>
                  </div>
                </div>
                <CardTitle className='text-lg leading-tight pr-8 text-gray-900 group-hover:text-blue-600 transition-colors'>
                  {post.title}
                </CardTitle>
                <div className='flex items-center gap-2 mt-3'>
                  <div className='p-1.5 bg-blue-50 rounded-lg'>
                    <Clock className='w-4 h-4 text-blue-600' />
                  </div>
                  <span className='text-sm text-gray-600 font-medium'>
                    {formatDate(post.scheduledAt)}
                  </span>
                </div>
              </CardHeader>

              <CardContent className='pt-0'>
                <div className='space-y-4'>
                  <div className='flex items-center gap-2 flex-wrap'>
                    {post.platform.map((platform, index) => (
                      <Badge
                        key={index}
                        variant='outline'
                        className={`${getPlatformColor(platform)} text-xs border-2 hover:scale-105 transition-transform cursor-pointer`}
                      >
                        {platform}
                      </Badge>
                    ))}
                  </div>

                  <p className='text-sm text-gray-600 line-clamp-3 leading-relaxed'>
                    {post.content}
                  </p>

                  <div className='flex items-center gap-2 flex-wrap'>
                    {post.tags.slice(0, 3).map((tag, index) => (
                      <Badge
                        key={index}
                        variant='secondary'
                        className='text-xs bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors cursor-pointer'
                      >
                        #{tag}
                      </Badge>
                    ))}
                    {post.tags.length > 3 && (
                      <span className='text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full'>
                        +{post.tags.length - 3}
                      </span>
                    )}
                  </div>

                  {post.engagement && (
                    <div className='grid grid-cols-2 gap-3 pt-3 border-t border-gray-100'>
                      <div className='text-center p-2 bg-blue-50 rounded-lg'>
                        <div className='text-sm font-semibold text-blue-900'>
                          {post.engagement.views.toLocaleString()}
                        </div>
                        <div className='text-xs text-blue-600'>Vues</div>
                      </div>
                      <div className='text-center p-2 bg-green-50 rounded-lg'>
                        <div className='text-sm font-semibold text-green-900'>
                          {(post.engagement.likes + post.engagement.shares + post.engagement.comments).toLocaleString()}
                        </div>
                        <div className='text-xs text-green-600'>Interactions</div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Calendar className='w-5 h-5' />
              Publications programmées ({filteredPosts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='space-y-3'>
              {filteredPosts.map(post => (
                <div
                  key={post.id}
                  className='flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors'
                >
                  <div className='flex-1'>
                    <div className='flex items-center gap-3 mb-2'>
                      <h3 className='font-medium'>{post.title}</h3>
                      <div
                        className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(post.status)}`}
                      >
                        {getStatusIcon(post.status)}
                        {post.status === 'scheduled'
                          ? 'Programmé'
                          : post.status === 'published'
                            ? 'Publié'
                            : post.status === 'failed'
                              ? 'Échec'
                              : post.status === 'draft'
                                ? 'Brouillon'
                                : 'En pause'}
                      </div>
                    </div>
                    <div className='flex items-center gap-4 text-sm text-gray-600'>
                      <span className='flex items-center gap-1'>
                        <Clock className='w-3 h-3' />
                        {formatDate(post.scheduledAt)}
                      </span>
                      <div className='flex items-center gap-1'>
                        {post.platform.map((platform, index) => (
                          <Badge
                            key={index}
                            variant='outline'
                            className={`${getPlatformColor(platform)} text-xs`}
                          >
                            {platform}
                          </Badge>
                        ))}
                      </div>
                      {post.engagement && (
                        <span className='flex items-center gap-1'>
                          <Eye className='w-3 h-3' />
                          {post.engagement.views} vues
                        </span>
                      )}
                    </div>
                  </div>
                  <div className='flex items-center gap-2'>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleEditPost(post)}
                      title='Modifier'
                    >
                      <Edit className='w-4 h-4' />
                    </Button>
                    <div className='relative'>
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() =>
                          setActiveDropdown(
                            activeDropdown === post.id ? null : post.id
                          )
                        }
                        title="Plus d'options"
                      >
                        <MoreVertical className='w-4 h-4' />
                      </Button>
                      {activeDropdown === post.id && (
                        <div className='absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10'>
                          <div className='py-1'>
                            <button
                              onClick={() => handleDuplicatePost(post)}
                              className='flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100'
                            >
                              <Copy className='w-4 h-4 mr-2' />
                              Dupliquer
                            </button>
                            {/* Visualiser - seulement pour les posts programmés et publiés */}
                            {(post.status === 'scheduled' || post.status === 'published') && (
                              <button
                                onClick={() => handleViewPost(post)}
                                className='flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100'
                              >
                                <Eye className='w-4 h-4 mr-2' />
                                Visualiser
                              </button>
                            )}
                            {/* Mettre en pause - seulement pour les posts programmés */}
                            {post.status === 'scheduled' && (
                              <button
                                onClick={() => handlePausePost(post.id)}
                                className='flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100'
                              >
                                <Pause className='w-4 h-4 mr-2' />
                                Mettre en pause
                              </button>
                            )}
                            <button
                              onClick={() => handleDeletePost(post.id)}
                              className='flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50'
                            >
                              <Trash2 className='w-4 h-4 mr-2' />
                              Supprimer
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {filteredPosts.length === 0 && (
                <div className='text-center py-12'>
                  <Calendar className='w-12 h-12 text-gray-300 mx-auto mb-4' />
                  <h3 className='font-medium text-gray-900 mb-2'>
                    Aucune publication trouvée
                  </h3>
                  <p className='text-gray-500 mb-4'>
                    Aucune publication ne correspond à vos critères de
                    recherche.
                  </p>
                  <Button onClick={handleCreatePost} className='gap-2'>
                    <Plus className='w-4 h-4' />
                    Créer une publication
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modal de création/édition de post */}
      <PostModal
        isOpen={isPostModalOpen}
        onClose={() => {
          setIsPostModalOpen(false)
          setSelectedPost(null)
        }}
        onSave={() => {
          setIsPostModalOpen(false)
          setSelectedPost(null)
        }}
        post={
          selectedPost
            ? {
                id: selectedPost?.id || '',
                title: selectedPost?.title || '',
                content: selectedPost?.content || '',
                scheduledAt: selectedPost?.scheduledAt || '',
                status: selectedPost?.status || 'draft',
                platform: selectedPost?.platform || [],
                tags: selectedPost?.tags || [],
              }
            : undefined
        }
      />

      {/* Modal de visualisation de post */}
      <PostViewer
        isOpen={isPostViewerOpen}
        onClose={() => setIsPostViewerOpen(false)}
        post={postToView}
      />
    </div>
  )
}
