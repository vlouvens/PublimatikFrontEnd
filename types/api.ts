// Types pour les Posts selon le guide API
export interface PostDto {
  id: string
  title: string
  content: string
  imageUrl?: string
  status: 'Draft' | 'Scheduled' | 'Published' | 'Failed'
  createdAt: string
  updatedAt?: string
  scheduledDate?: string
  publishedAt?: string
  tags: string[]
  targetPlatforms: string[]
  engagement?: EngagementStats
}

export interface CreatePostRequest {
  title: string // Requis, max 500 caractères
  content: string // Requis, max 5000 caractères
  imageUrl?: string // URL valide
  scheduledDate?: string // ISO date, au moins 5 min dans le futur
  tags?: string[] // Max 10 tags
  targetPlatforms?: string[] // Plateformes supportées
  status?: 'Draft' | 'Scheduled' // Default: "Draft"
}

export interface PostsQueryParams {
  page?: number // Default: 1
  pageSize?: number // Default: 10, Max: 100
  status?: 'Draft' | 'Scheduled' | 'Published' | 'Failed' | 'All'
  sortBy?: 'CreatedDate' | 'UpdatedDate' | 'Title' | 'Status'
  sortOrder?: 'Asc' | 'Desc'
  search?: string // Recherche dans titre et contenu
  tags?: string // Tags séparés par virgules
  fromDate?: string // ISO date
  toDate?: string // ISO date
}

export interface PagedPostsResponse {
  items: PostDto[]
  currentPage: number
  totalItems: number
  totalPages: number
  pageSize: number
  hasNext: boolean
  hasPrevious: boolean
}

export interface EngagementStats {
  likes: number
  comments: number
  shares: number
  impressions: number
  engagementRate: number
}

// Types pour les Médias
export interface MediaUploadResponse {
  id: string
  fileName: string
  originalFileName: string
  contentType: string
  fileSize: number
  url: string // URL publique du fichier
  thumbnailUrl?: string // URL miniature pour images
  metadata: MediaMetadata
  createdAt: string
}

export interface MediaMetadata {
  width?: number
  height?: number
  duration?: number // Pour les vidéos
  description?: string
  tags?: string[]
  category?: string
}

export interface InitiateUploadRequest {
  fileName: string
  contentType: string
  fileSize: number
  description?: string
  tags?: string[]
}

export interface InitiateUploadResponse {
  sessionId: string
  chunkSize: number // Taille recommandée des chunks
  totalChunks: number
  expiresAt: string
}

// Types pour les Abonnements Stripe
export interface SubscriptionDto {
  id: string
  planId: string
  status: 'active' | 'canceled' | 'past_due' | 'trialing'
  billingInterval: 'month' | 'year'
  currentPeriodStart: string
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
}

export interface SubscriptionPlanDto {
  id: string
  name: string
  description: string
  price: number
  currency: string
  billingInterval: 'month' | 'year'
  features: string[]
  limits: PlanLimits
}

export interface PlanLimits {
  postsPerMonth: number
  mediaStorageGB: number
  socialPlatforms: number
  aiGenerations: number
  analyticsRetention: number
}

export interface TrialInfoDto {
  isTrialing: boolean
  trialStart?: string
  trialEnd?: string
  trialDaysRemaining?: number
}

export interface SubscriptionStatusResponse {
  userId: string
  currentSubscription?: SubscriptionDto
  availablePlans: SubscriptionPlanDto[]
  canUpgrade: boolean
  canDowngrade: boolean
  nextBillingDate?: string
  nextBillingAmount?: number
  trialInfo?: TrialInfoDto
}

export interface CreateStripeSubscriptionDto {
  planId: string // ID du plan Stripe
  paymentMethodId: string // Payment Method ID depuis Stripe
  billingInterval?: 'month' | 'year' // Default: "month"
  startTrial?: boolean // Default: false
  trialDays?: number // Default: 14
  promoCode?: string // Code promotionnel optionnel
}

export interface StripeSubscriptionDetailsDto {
  subscriptionId: string
  customerId: string
  status: string
  planName: string
  amount: number
  currency: string
  billingInterval: string
  currentPeriodStart: string
  currentPeriodEnd: string
  trialEnd?: string
  nextInvoice?: InvoiceDto
  paymentMethod?: PaymentMethodDto
}

export interface InvoiceDto {
  id: string
  amount: number
  currency: string
  dueDate: string
  status: string
}

export interface PaymentMethodDto {
  id: string
  type: string
  brand?: string
  last4?: string
  expiryMonth?: number
  expiryYear?: number
}

export interface FeatureAccessResponse {
  canUse: boolean
  featureName: string
  currentUsage: number
  limit: number // -1 pour illimité
  usagePercentage: number
  resetDate?: string // Quand le quota se remet à zéro
  requiredPlan?: string // Plan requis si accès refusé
}

// Types pour les Analytics
export interface AnalyticsDashboardDto {
  overview: OverviewMetrics
  platformMetrics: PlatformMetric[]
  topContent: TopContentItem[]
  engagement: EngagementSummary
  trends: TrendDataPoint[]
  generatedAt: string
}

export interface OverviewMetrics {
  totalPosts: number
  publishedPosts: number
  totalEngagement: number
  avgEngagementRate: number
  reachTotal: number
  impressionsTotal: number
}

export interface PlatformMetric {
  platform: string
  posts: number
  engagement: number
  reach: number
  clicks: number
}

export interface TopContentItem {
  id: string
  title: string
  engagement: number
  platform: string
  publishedAt: string
}

export interface EngagementSummary {
  totalLikes: number
  totalComments: number
  totalShares: number
  avgEngagementRate: number
}

export interface TrendDataPoint {
  date: string
  value: number
  metric: string
}

export interface AnalyticsDashboardParams {
  period?: 'today' | 'week' | 'month' | 'quarter' | 'year'
  startDate?: string // ISO date
  endDate?: string // ISO date
  platforms?: string[] // Filtrer par plateformes
}

// Types pour le Multilingue
export interface SupportedLanguage {
  code: string // "fr", "en", "es", "de"
  label: string // "Français", "English"
  nativeName: string // "Français", "English"
  isActive: boolean
  isDefault: boolean
  direction: 'ltr' | 'rtl'
}

export interface I18nQueryParams {
  locale: string // Code langue (fr, en, es, de)
  namespace?: string // "common", "ui", "errors"
  keys?: string[] // Clés spécifiques
}

export interface I18nTranslations {
  [key: string]: string // Clé -> Traduction
}

// Types pour SuperAdmin
export interface SuperAdminDashboardDto {
  totalUsers: number
  activeUsers: number
  totalSubscriptions: number
  monthlyRecurringRevenue: number
  churnRate: number
  usersByPlan: { [plan: string]: number }
  recentActivities: RecentActivityDto[]
  systemHealth: SystemHealthDto
}

export interface RecentActivityDto {
  id: string
  type: string
  description: string
  timestamp: string
  userId?: string
  userName?: string
}

export interface SystemHealthDto {
  status: 'healthy' | 'degraded' | 'critical'
  uptime: number
  responseTime: number
  errorRate: number
  warnings: string[]
}

export interface UserListRequest {
  page?: number
  pageSize?: number // Max: 100
  emailFilter?: string
  role?: 'User' | 'Admin' | 'SuperAdmin'
  fromDate?: string
  toDate?: string
  includeDeleted?: boolean
}

// Types pour la sécurité avancée
export interface JWTPayload {
  sub: string // User ID
  email: string
  role: string
  name: string
  iat: number // Issued at
  exp: number // Expires at
  jti: string // JWT ID pour révocation
}

export interface SecurityHeaders {
  Authorization: string
  'X-Request-ID': string // UUID pour traçabilité
  'X-Client-Version': string // Version de votre app
  'User-Agent': string // Identification client
}

export interface RateLimitHeaders {
  'X-RateLimit-Limit': number
  'X-RateLimit-Remaining': number
  'X-RateLimit-Reset': number
  'X-RateLimit-RetryAfter'?: number // Si limite atteinte
}

// Types d'erreur standardisés
export interface ApiErrorResponse {
  error: {
    code: string // Code erreur unique
    message: string // Message utilisateur
    details?: string // Détails techniques
    field?: string // Champ en erreur
    timestamp: string // ISO date
    requestId: string // ID de traçabilité
  }
}

// Codes d'erreur communs
export type ErrorCode =
  | 'AUTH_001' // Token manquant
  | 'AUTH_002' // Token invalide
  | 'AUTH_003' // Token expiré
  | 'PLAN_001' // Quota dépassé
  | 'PLAN_002' // Fonctionnalité non disponible
  | 'FILE_001' // Format non supporté
  | 'FILE_002' // Fichier trop volumineux
  | 'VALIDATION_001' // Données invalides
  | 'NETWORK_001' // Erreur réseau
  | 'SERVER_001' // Erreur serveur interne

// Configuration CORS
export interface CorsConfig {
  origin: string[]
  methods: string[]
  allowedHeaders: string[]
  credentials: boolean
  maxAge: number
}

// Configuration des environnements
export interface ApiEnvironmentConfig {
  development: string
  staging: string
  production: string
}

export interface UserProfileResponse {
  id: string
  name: string
  email: string
  company?: string
  role: string
  createdAt: string
  updatedAt?: string
  lastLoginAt?: string
  preferences?: UserPreferences
}

export interface UserPreferences {
  language: string
  timezone: string
  notifications: NotificationSettings
}

export interface NotificationSettings {
  email: boolean
  push: boolean
  sms: boolean
  marketing: boolean
}
export interface UserStats {
  totalPosts: number
  publishedPosts: number
  draftPosts: number
  lastLoginAt: string
  memberSince: string
  totalConnections: number
  activityByMonth: Record<string, number>
}
