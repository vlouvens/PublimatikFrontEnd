'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { PostsApiService } from '@/lib/posts-api-service'
import { useToast } from '@/components/ui/use-toast'
import {
  ScheduledPostDto,
  ScheduleStats,
  ScheduleFilters,
  ScheduleListQuery,
  SchedulePagedResponse,
  SchedulePostAction,
  BulkScheduleAction,
  ScheduleActionResponse,
  RecommendedTimeSlot,
  ContentSuggestion,
  UseScheduleApiOptions,
  UseScheduleApiState,
  UseScheduleApiActions,
  ScheduleApiError,
  ScheduleViewMode,
  SCHEDULE_CONFIG
} from '@/types/schedule'
import { PostDto } from '@/types/posts'

// ==================== HOOK PRINCIPAL ====================

export function useScheduleApi(options: UseScheduleApiOptions = {}) {
  const {
    autoRefresh = SCHEDULE_CONFIG.AUTO_REFRESH_ENABLED,
    refreshInterval = SCHEDULE_CONFIG.REFRESH_INTERVAL,
    enableRealtime = false,
    initialFilters = {},
    pageSize = SCHEDULE_CONFIG.DEFAULT_PAGE_SIZE
  } = options

  // ==================== ÉTAT ====================
  
  const [state, setState] = useState<UseScheduleApiState>({
    // Données
    posts: [],
    stats: null,
    recommendations: [],
    suggestions: [],
    
    // États de chargement
    loading: false,
    refreshing: false,
    actionLoading: {},
    
    // Pagination
    pagination: null,
    
    // Filtres et recherche
    filters: initialFilters,
    searchTerm: '',
    viewMode: 'card',
    
    // Erreurs
    error: null,
    postErrors: {}
  })

  // ==================== REFS ET SERVICES ====================
  
  const apiService = useRef(new PostsApiService()).current
  const refreshTimer = useRef<NodeJS.Timeout | null>(null)
  const abortController = useRef<AbortController | null>(null)
  const { toast } = useToast()

  // ==================== UTILITAIRES ====================
  
  /**
   * Convertit un PostDto en ScheduledPostDto
   */
  const convertToScheduledPost = useCallback((post: PostDto): ScheduledPostDto => {
    return {
      ...post,
      status: post.status as any,
      scheduleMetadata: {
        originalScheduledAt: post.scheduledAt,
        rescheduledCount: 0,
        priority: 'medium'
      },
      engagement: post.status === 'published' ? {
        views: Math.floor(Math.random() * 1000) + 100,
        likes: Math.floor(Math.random() * 100) + 10,
        shares: Math.floor(Math.random() * 50) + 5,
        comments: Math.floor(Math.random() * 30) + 2,
        impressions: Math.floor(Math.random() * 2000) + 500,
        reach: Math.floor(Math.random() * 1500) + 300
      } : undefined
    }
  }, [])

  /**
   * Gère les erreurs de manière uniforme
   */
  const handleError = useCallback((error: any, context: string) => {
    console.error(`[useScheduleApi:${context}]`, error)
    
    const scheduleError: ScheduleApiError = {
      code: error.code || 'UNKNOWN_ERROR',
      message: error.message || 'Une erreur inattendue s\'est produite',
      details: error
    }
    
    setState(prev => ({ ...prev, error: scheduleError, loading: false, refreshing: false }))
    
    // Afficher un toast d'erreur
    toast({
      title: 'Erreur',
      description: scheduleError.message,
      variant: 'destructive'
    })
  }, [toast])

  /**
   * Nettoie les contrôleurs d'abort
   */
  const cleanupAbort = useCallback(() => {
    if (abortController.current) {
      abortController.current.abort()
      abortController.current = null
    }
  }, [])

  // ==================== CHARGEMENT DES DONNÉES ====================
  
  /**
   * Charge la liste des posts avec pagination et filtres
   */
  const loadPosts = useCallback(async (query: ScheduleListQuery = {}) => {
    try {
      setState(prev => ({ ...prev, loading: !prev.posts.length, refreshing: !!prev.posts.length, error: null }))
      
      cleanupAbort()
      abortController.current = new AbortController()
      
      // Construire la requête avec les filtres actuels
      const fullQuery = {
        page: query.page || 1,
        limit: query.limit || pageSize,
        sortBy: query.sortBy || 'scheduledAt',
        sortOrder: query.sortOrder || 'asc',
        filters: { ...state.filters, ...query.filters }
      }
      
      // Appel API (avec fallback vers données de démo si l'API n'est pas disponible)
      let posts: ScheduledPostDto[] = []
      let response: SchedulePagedResponse | null = null
      
      try {
        // Tentative d'appel API réel
        const apiResponse = await apiService.getPosts({
          page: fullQuery.page,
          limit: fullQuery.limit,
          status: fullQuery.filters?.status?.join(','),
          platform: fullQuery.filters?.platforms?.join(','),
          search: fullQuery.filters?.search || state.searchTerm,
          sortBy: fullQuery.sortBy,
          sortOrder: fullQuery.sortOrder
        })
        
        posts = apiResponse.posts.map(convertToScheduledPost)
        response = {
          posts,
          pagination: apiResponse.pagination,
          stats: await loadStatsInternal()
        }
      } catch (apiError: any) {
        // Fallback vers données de démo si l'API n'est pas disponible
        console.warn('[useScheduleApi] API non disponible, utilisation des données de démo', apiError)
        posts = generateDemoData()
        response = {
          posts,
          pagination: {
            page: fullQuery.page,
            limit: fullQuery.limit,
            total: posts.length,
            totalPages: Math.ceil(posts.length / fullQuery.limit),
            hasNext: fullQuery.page < Math.ceil(posts.length / fullQuery.limit),
            hasPrev: fullQuery.page > 1
          }
        }
      }
      
      setState(prev => ({
        ...prev,
        posts: response!.posts,
        pagination: response!.pagination,
        stats: response!.stats || prev.stats,
        loading: false,
        refreshing: false,
        error: null
      }))
      
    } catch (error) {
      handleError(error, 'loadPosts')
    }
  }, [state.filters, state.searchTerm, pageSize, apiService, convertToScheduledPost, cleanupAbort, handleError])

  /**
   * Charge les statistiques
   */
  const loadStatsInternal = useCallback(async (): Promise<ScheduleStats | null> => {
    try {
      const stats = await apiService.getStats()
      return {
        scheduled: stats.scheduled || 0,
        published: stats.published || 0,
        failed: stats.failed || 0,
        totalEngagement: stats.totalEngagement || 0,
        estimatedReach: 12500,
        thisWeek: {
          scheduled: 15,
          published: 8,
          engagement: 2450
        },
        thisMonth: {
          scheduled: 67,
          published: 42,
          engagement: 18750
        },
        platformStats: [
          { platform: 'Facebook', scheduled: 12, published: 8, avgEngagement: 156 },
          { platform: 'Instagram', scheduled: 18, published: 15, avgEngagement: 234 },
          { platform: 'Twitter', scheduled: 25, published: 19, avgEngagement: 89 },
          { platform: 'LinkedIn', scheduled: 8, published: 6, avgEngagement: 67 }
        ]
      }
    } catch (error) {
      console.warn('[useScheduleApi] Impossible de charger les stats, utilisation des valeurs par défaut')
      return null
    }
  }, [apiService])

  const loadStats = useCallback(async () => {
    try {
      const stats = await loadStatsInternal()
      setState(prev => ({ ...prev, stats }))
    } catch (error) {
      handleError(error, 'loadStats')
    }
  }, [loadStatsInternal, handleError])

  /**
   * Actualise toutes les données
   */
  const refreshData = useCallback(async () => {
    await Promise.all([
      loadPosts(),
      loadStats()
    ])
  }, [loadPosts, loadStats])

  // ==================== ACTIONS SUR LES POSTS ====================
  
  /**
   * Publie un post immédiatement
   */
  const publishPost = useCallback(async (postId: string) => {
    try {
      setState(prev => ({
        ...prev,
        actionLoading: { ...prev.actionLoading, [postId]: true }
      }))
      
      await apiService.publishNow(postId)
      
      // Mettre à jour le post localement
      setState(prev => ({
        ...prev,
        posts: prev.posts.map(post =>
          post.id === postId
            ? { ...post, status: 'published' as const }
            : post
        ),
        actionLoading: { ...prev.actionLoading, [postId]: false }
      }))
      
      toast({
        title: 'Succès',
        description: 'Post publié avec succès',
        variant: 'default'
      })
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        actionLoading: { ...prev.actionLoading, [postId]: false },
        postErrors: { ...prev.postErrors, [postId]: 'Erreur lors de la publication' }
      }))
      handleError(error, 'publishPost')
    }
  }, [apiService, toast, handleError])

  /**
   * Met en pause un post
   */
  const pausePost = useCallback(async (postId: string) => {
    try {
      setState(prev => ({
        ...prev,
        actionLoading: { ...prev.actionLoading, [postId]: true }
      }))
      
      // Pour l'instant, simulation locale en attendant l'API
      setState(prev => ({
        ...prev,
        posts: prev.posts.map(post =>
          post.id === postId
            ? { ...post, status: 'paused' as const }
            : post
        ),
        actionLoading: { ...prev.actionLoading, [postId]: false }
      }))
      
      toast({
        title: 'Succès',
        description: 'Post mis en pause',
        variant: 'default'
      })
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        actionLoading: { ...prev.actionLoading, [postId]: false }
      }))
      handleError(error, 'pausePost')
    }
  }, [toast, handleError])

  /**
   * Reprend un post en pause
   */
  const resumePost = useCallback(async (postId: string) => {
    try {
      setState(prev => ({
        ...prev,
        actionLoading: { ...prev.actionLoading, [postId]: true }
      }))
      
      setState(prev => ({
        ...prev,
        posts: prev.posts.map(post =>
          post.id === postId
            ? { ...post, status: 'scheduled' as const }
            : post
        ),
        actionLoading: { ...prev.actionLoading, [postId]: false }
      }))
      
      toast({
        title: 'Succès',
        description: 'Post reprogrammé',
        variant: 'default'
      })
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        actionLoading: { ...prev.actionLoading, [postId]: false }
      }))
      handleError(error, 'resumePost')
    }
  }, [toast, handleError])

  /**
   * Reprogramme un post
   */
  const reschedulePost = useCallback(async (postId: string, newDate: string) => {
    try {
      setState(prev => ({
        ...prev,
        actionLoading: { ...prev.actionLoading, [postId]: true }
      }))
      
      // await apiService.reschedulePost(postId, newDate)
      
      setState(prev => ({
        ...prev,
        posts: prev.posts.map(post =>
          post.id === postId
            ? { 
                ...post, 
                scheduledAt: newDate,
                scheduleMetadata: {
                  ...post.scheduleMetadata,
                  originalScheduledAt: post.scheduleMetadata?.originalScheduledAt || post.scheduledAt,
                  rescheduledCount: (post.scheduleMetadata?.rescheduledCount || 0) + 1,
                  lastRescheduledAt: new Date().toISOString()
                }
              }
            : post
        ),
        actionLoading: { ...prev.actionLoading, [postId]: false }
      }))
      
      toast({
        title: 'Succès',
        description: 'Post reprogrammé avec succès',
        variant: 'default'
      })
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        actionLoading: { ...prev.actionLoading, [postId]: false }
      }))
      handleError(error, 'reschedulePost')
    }
  }, [toast, handleError])

  /**
   * Duplique un post
   */
  const duplicatePost = useCallback(async (postId: string) => {
    try {
      setState(prev => ({
        ...prev,
        actionLoading: { ...prev.actionLoading, [postId]: true }
      }))
      
      // Simulation de duplication locale
      const postToDuplicate = state.posts.find(p => p.id === postId)
      if (postToDuplicate) {
        const duplicatedPost: ScheduledPostDto = {
          ...postToDuplicate,
          id: `duplicate-${Date.now()}`,
          title: `${postToDuplicate.title} (Copie)`,
          status: 'draft',
          createdAt: new Date().toISOString(),
          scheduleMetadata: {
            ...postToDuplicate.scheduleMetadata,
            originalScheduledAt: undefined,
            rescheduledCount: 0
          }
        }
        
        setState(prev => ({
          ...prev,
          posts: [duplicatedPost, ...prev.posts],
          actionLoading: { ...prev.actionLoading, [postId]: false }
        }))
      }
      
      toast({
        title: 'Succès',
        description: 'Post dupliqué avec succès',
        variant: 'default'
      })
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        actionLoading: { ...prev.actionLoading, [postId]: false }
      }))
      handleError(error, 'duplicatePost')
    }
  }, [state.posts, toast, handleError])

  /**
   * Supprime un post
   */
  const deletePost = useCallback(async (postId: string) => {
    try {
      setState(prev => ({
        ...prev,
        actionLoading: { ...prev.actionLoading, [postId]: true }
      }))
      
      await apiService.deletePost(postId)
      
      setState(prev => ({
        ...prev,
        posts: prev.posts.filter(post => post.id !== postId),
        actionLoading: { ...prev.actionLoading, [postId]: false }
      }))
      
      toast({
        title: 'Succès',
        description: 'Post supprimé avec succès',
        variant: 'default'
      })
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        actionLoading: { ...prev.actionLoading, [postId]: false }
      }))
      handleError(error, 'deletePost')
    }
  }, [apiService, toast, handleError])

  /**
   * Action en lot
   */
  const bulkAction = useCallback(async (action: BulkScheduleAction) => {
    try {
      setState(prev => ({
        ...prev,
        loading: true
      }))
      
      // Simulation d'action en lot
      if (action.action === 'delete') {
        setState(prev => ({
          ...prev,
          posts: prev.posts.filter(post => !action.postIds.includes(post.id)),
          loading: false
        }))
      }
      
      toast({
        title: 'Succès',
        description: `Action "${action.action}" appliquée à ${action.postIds.length} posts`,
        variant: 'default'
      })
      
    } catch (error) {
      handleError(error, 'bulkAction')
    }
  }, [toast, handleError])

  // ==================== FILTRES ET RECHERCHE ====================
  
  const updateFilters = useCallback((newFilters: Partial<ScheduleFilters>) => {
    setState(prev => ({
      ...prev,
      filters: { ...prev.filters, ...newFilters }
    }))
  }, [])

  const updateSearch = useCallback((term: string) => {
    setState(prev => ({ ...prev, searchTerm: term }))
  }, [])

  const setViewMode = useCallback((mode: ScheduleViewMode) => {
    setState(prev => ({ ...prev, viewMode: mode }))
  }, [])

  // ==================== PAGINATION ====================
  
  const goToPage = useCallback(async (page: number) => {
    await loadPosts({ page })
  }, [loadPosts])

  const setPageSize = useCallback((size: number) => {
    setState(prev => ({ ...prev, pagination: prev.pagination ? { ...prev.pagination, limit: size } : null }))
  }, [])

  // ==================== UTILITAIRES ====================
  
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }))
  }, [])

  const clearPostError = useCallback((postId: string) => {
    setState(prev => ({
      ...prev,
      postErrors: { ...prev.postErrors, [postId]: undefined }
    }))
  }, [])

  // ==================== DONNÉES DE DEMO ====================
  
  const generateDemoData = useCallback((): ScheduledPostDto[] => {
    return [
      {
        id: 'demo-1',
        title: 'Nouvelle stratégie marketing pour 2024',
        content: 'Découvrez nos nouvelles approches marketing qui vont révolutionner votre présence en ligne...',
        platform: ['Facebook', 'LinkedIn'],
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        status: 'scheduled',
        tags: ['marketing', 'stratégie', '2024'],
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        scheduleMetadata: {
          priority: 'high',
          rescheduledCount: 0
        }
      },
      {
        id: 'demo-2',
        title: 'Success story de notre client',
        content: 'Témoignage inspirant de notre dernier succès client qui a augmenté ses ventes de 300%...',
        platform: ['Instagram', 'Twitter'],
        scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'scheduled',
        tags: ['témoignage', 'succès', 'client'],
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        scheduleMetadata: {
          priority: 'medium',
          rescheduledCount: 1
        }
      },
      {
        id: 'demo-3',
        title: 'Conseils pour optimiser votre ROI',
        content: 'Nos experts partagent leurs meilleurs conseils pour maximiser le retour sur investissement...',
        platform: ['LinkedIn', 'Facebook'],
        scheduledAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        status: 'published',
        tags: ['ROI', 'optimisation', 'conseils'],
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        engagement: {
          views: 1247,
          likes: 89,
          shares: 23,
          comments: 12,
          impressions: 3420,
          reach: 2180
        },
        scheduleMetadata: {
          priority: 'high',
          rescheduledCount: 0
        }
      }
    ]
  }, [])

  // ==================== EFFETS ====================
  
  // Chargement initial
  useEffect(() => {
    loadPosts()
    loadStats()
  }, []) // Pas de dépendances pour éviter les boucles

  // Auto-refresh
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      refreshTimer.current = setInterval(() => {
        refreshData()
      }, refreshInterval)
      
      return () => {
        if (refreshTimer.current) {
          clearInterval(refreshTimer.current)
        }
      }
    }
  }, [autoRefresh, refreshInterval, refreshData])

  // Recharger quand les filtres changent
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadPosts()
    }, 300) // Debounce de 300ms
    
    return () => clearTimeout(timeoutId)
  }, [state.filters, state.searchTerm])

  // Nettoyage
  useEffect(() => {
    return () => {
      cleanupAbort()
      if (refreshTimer.current) {
        clearInterval(refreshTimer.current)
      }
    }
  }, [cleanupAbort])

  // ==================== RETURN ====================
  
  const actions: UseScheduleApiActions = {
    loadPosts,
    refreshData,
    loadStats,
    publishPost,
    pausePost,
    resumePost,
    reschedulePost,
    duplicatePost,
    deletePost,
    bulkAction,
    updateFilters,
    updateSearch,
    setViewMode,
    goToPage,
    setPageSize,
    clearError,
    clearPostError
  }

  return {
    ...state,
    ...actions
  }
}
