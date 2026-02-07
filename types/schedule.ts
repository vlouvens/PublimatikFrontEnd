import { PostDto, PostState, SupportedPlatform } from './posts'

// ==================== TYPES POUR LA PAGE SCHEDULE ====================

// Interface pour les posts programmés dans le schedule
export interface ScheduledPostDto {
  id: string
  title: string
  content: string
  platform: string[] // Plus flexible que SupportedPlatform[]
  scheduledAt: string
  status: 'scheduled' | 'published' | 'failed' | 'draft' | 'paused'
  tags: string[]
  createdAt: string
  updatedAt?: string
  userId?: string
  
  // Métadonnées spécifiques au schedule
  scheduleMetadata?: {
    originalScheduledAt?: string
    rescheduledCount?: number
    lastRescheduledAt?: string
    priority?: 'low' | 'medium' | 'high'
  }
  
  // Statistiques d'engagement pour les posts publiés
  engagement?: {
    views: number
    likes: number
    shares: number
    comments: number
    impressions?: number
    reach?: number
  }
  
  // Informations sur l'auteur
  author?: {
    id: string
    name: string
    avatar?: string
  }
}

// Interface pour les statistiques du calendrier
export interface ScheduleStats {
  scheduled: number
  published: number
  failed: number
  totalEngagement: number
  estimatedReach: number
  
  // Statistiques par période
  thisWeek: {
    scheduled: number
    published: number
    engagement: number
  }
  thisMonth: {
    scheduled: number
    published: number
    engagement: number
  }
  
  // Performances par plateforme
  platformStats: Array<{
    platform: SupportedPlatform
    scheduled: number
    published: number
    avgEngagement: number
  }>
}

// Interface pour les filtres de recherche
export interface ScheduleFilters {
  status?: ('scheduled' | 'published' | 'failed' | 'draft' | 'paused')[]
  platforms?: SupportedPlatform[]
  dateRange?: {
    from: string
    to: string
  }
  tags?: string[]
  search?: string
  author?: string
  priority?: ('low' | 'medium' | 'high')[]
}

// Interface pour la requête de liste des posts programmés
export interface ScheduleListQuery {
  page?: number
  limit?: number
  sortBy?: 'scheduledAt' | 'createdAt' | 'title' | 'engagement'
  sortOrder?: 'asc' | 'desc'
  filters?: ScheduleFilters
}

// Interface pour la réponse paginée
export interface SchedulePagedResponse {
  posts: ScheduledPostDto[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
  stats?: ScheduleStats
}

// Interface pour les actions sur les posts
export interface SchedulePostAction {
  action: 'publish' | 'pause' | 'resume' | 'reschedule' | 'duplicate' | 'delete'
  postId: string
  data?: {
    newScheduledAt?: string
    reason?: string
    [key: string]: any
  }
}

// Interface pour les actions en lot
export interface BulkScheduleAction {
  action: 'publish' | 'pause' | 'resume' | 'reschedule' | 'delete'
  postIds: string[]
  data?: {
    newScheduledAt?: string
    reason?: string
    [key: string]: any
  }
}

// Interface pour la réponse des actions
export interface ScheduleActionResponse {
  success: boolean
  message: string
  affectedPosts: string[]
  errors?: Array<{
    postId: string
    error: string
  }>
}

// Types pour les vues du calendrier
export type ScheduleViewMode = 'card' | 'list' | 'calendar'

// Interface pour les créneaux de publication recommandés
export interface RecommendedTimeSlot {
  datetime: string
  platform: SupportedPlatform
  score: number
  reason: string
  expectedEngagement: number
}

// Interface pour les suggestions de contenu
export interface ContentSuggestion {
  id: string
  type: 'trending_topic' | 'optimal_time' | 'content_improvement' | 'platform_specific'
  title: string
  description: string
  confidence: number
  actionable: boolean
  data?: any
}

// ==================== TYPES POUR LES ERREURS ====================

export interface ScheduleApiError {
  code: string
  message: string
  field?: string
  details?: any
}

// ==================== TYPES POUR LE HOOK ====================

export interface UseScheduleApiOptions {
  autoRefresh?: boolean
  refreshInterval?: number
  enableRealtime?: boolean
  initialFilters?: ScheduleFilters
  pageSize?: number
}

export interface UseScheduleApiState {
  // Données
  posts: ScheduledPostDto[]
  stats: ScheduleStats | null
  recommendations: RecommendedTimeSlot[]
  suggestions: ContentSuggestion[]
  
  // États de chargement
  loading: boolean
  refreshing: boolean
  actionLoading: { [postId: string]: boolean }
  
  // Pagination
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  } | null
  
  // Filtres et recherche
  filters: ScheduleFilters
  searchTerm: string
  viewMode: ScheduleViewMode
  
  // Erreurs
  error: ScheduleApiError | null
  postErrors: { [postId: string]: string }
}

export interface UseScheduleApiActions {
  // Chargement des données
  loadPosts: (query?: ScheduleListQuery) => Promise<void>
  refreshData: () => Promise<void>
  loadStats: () => Promise<void>
  
  // Actions sur les posts
  publishPost: (postId: string) => Promise<void>
  pausePost: (postId: string) => Promise<void>
  resumePost: (postId: string) => Promise<void>
  reschedulePost: (postId: string, newDate: string) => Promise<void>
  duplicatePost: (postId: string) => Promise<void>
  deletePost: (postId: string) => Promise<void>
  
  // Actions en lot
  bulkAction: (action: BulkScheduleAction) => Promise<void>
  
  // Filtres et recherche
  updateFilters: (filters: Partial<ScheduleFilters>) => void
  updateSearch: (term: string) => void
  setViewMode: (mode: ScheduleViewMode) => void
  
  // Pagination
  goToPage: (page: number) => Promise<void>
  setPageSize: (size: number) => void
  
  // Utilitaires
  clearError: () => void
  clearPostError: (postId: string) => void
}

// ==================== CONSTANTS ====================

export const SCHEDULE_CONFIG = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  REFRESH_INTERVAL: 30000, // 30 secondes
  AUTO_REFRESH_ENABLED: true,
} as const

export const SCHEDULE_VIEW_MODES: ScheduleViewMode[] = ['card', 'list', 'calendar']

export const POST_STATUSES = [
  'scheduled',
  'published', 
  'failed',
  'draft',
  'paused'
] as const

export const PRIORITY_LEVELS = ['low', 'medium', 'high'] as const

export const SORT_OPTIONS = [
  { value: 'scheduledAt', label: 'Date de programmation' },
  { value: 'createdAt', label: 'Date de création' },
  { value: 'title', label: 'Titre' },
  { value: 'engagement', label: 'Engagement' },
] as const
