/**
 * Service API Publimatik - Implémentation complète selon le guide frontend developer
 * Sécurité: JWT, Rate Limiting, Validation, Gestion d'erreurs avancée
 * Fonctionnalités: Auth, Posts, Médias, Abonnements, Analytics, Multilingue
 */

import {
  ApiResponse,
  ApiConfig,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  RefreshTokenRequest,
  LogoutRequest,
  RateLimitInfo,
} from '@/types/auth'
import {
  PostDto,
  CreatePostRequest,
  PostsQueryParams,
  PagedPostsResponse,
  MediaUploadResponse,
  InitiateUploadRequest,
  InitiateUploadResponse,
  SubscriptionStatusResponse,
  CreateStripeSubscriptionDto,
  StripeSubscriptionDetailsDto,
  FeatureAccessResponse,
  AnalyticsDashboardDto,
  AnalyticsDashboardParams,
  SupportedLanguage,
  I18nQueryParams,
  I18nTranslations,
  SuperAdminDashboardDto,
  UserListRequest,
  ApiErrorResponse,
  UserProfileResponse,
  SecurityHeaders,
  ApiEnvironmentConfig,
} from '@/types/api'
import { getSafeStorage } from '@/lib/safeStorage'

// Configuration d'environnement selon le guide
const API_ENVIRONMENTS: ApiEnvironmentConfig = {
  development: 'https://localhost:5001',
  staging: 'https://api-staging.publimatik.com',
  production: 'https://api.publimatik.com',
}

// Rate limiting selon le guide
const RATE_LIMITS = {
  'POST /auth/login': { limit: 10, window: 15 * 60 * 1000 }, // 10 req / 15 min
  'POST /auth/register': { limit: 5, window: 15 * 60 * 1000 }, // 5 req / 15 min
  'POST /auth/forgot-password': { limit: 3, window: 60 * 60 * 1000 }, // 3 req / 60 min
  'GET /posts': { limit: 100, window: 60 * 1000 }, // 100 req / 1 min
  'POST /posts': { limit: 20, window: 60 * 1000 }, // 20 req / 1 min
  'POST /media/upload/*': { limit: 10, window: 60 * 1000 }, // 10 req / 1 min
} as const

// Utilitaire pour générer des UUIDs simples
function generateRequestId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// Classe d'erreur personnalisée avancée
class PublimatikApiError extends Error {
  public readonly code: string
  public readonly status: number
  public readonly details?: string
  public readonly field?: string
  public readonly timestamp: string
  public readonly requestId: string

  constructor(error: ApiErrorResponse['error']) {
    super(error.message)
    this.name = 'PublimatikApiError'
    this.code = error.code
    this.status = 500 // Valeur par défaut
    this.details = error.details
    this.field = error.field
    this.timestamp = error.timestamp
    this.requestId = error.requestId
  }
}

/**
 * Service API principal Publimatik
 * Implémente toutes les spécifications du guide frontend developer
 */
class PublimatikApiService {
  private config: ApiConfig
  private baseURL: string
  private timeout: number
  private environment: keyof ApiEnvironmentConfig

  constructor(environment: keyof ApiEnvironmentConfig = 'development') {
    this.environment = environment
    this.baseURL = API_ENVIRONMENTS[environment]
    this.timeout = 30000

    this.config = {
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: this.getDefaultHeaders(),
    }
  }

  /**
   * Headers de sécurité selon le guide
   */
  private getDefaultHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'User-Agent': 'Publimatik-Frontend/1.0.0',
      'X-Client-Version': '1.0.0',
    }
  }

  /**
   * Génère les headers de sécurité complets
   */
  private getSecurityHeaders(includeAuth = true): Record<string, string> {
    const headers: Record<string, string> = {
      ...this.getDefaultHeaders(),
      'X-Request-ID': generateRequestId(),
    }

    if (includeAuth) {
      const token = this.getAuthToken()
      if (token) {
        headers.Authorization = `Bearer ${token}`
      }
    }

    return headers
  }

  /**
   * Gestion sécurisée des tokens
   */
  private getAuthToken(): string | null {
    if (typeof window === 'undefined') return null
    const storage = getSafeStorage()
    return storage.getItem('auth_token')
  }

  private getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null
    const storage = getSafeStorage()
    return storage.getItem('refresh_token')
  }

  private storeTokens(token: string, refreshToken?: string): void {
    if (typeof window === 'undefined') return

    const storage = getSafeStorage()
    storage.setItem('auth_token', token)
    if (refreshToken) {
      storage.setItem('refresh_token', refreshToken)
    }
  }

  private clearTokens(): void {
    if (typeof window === 'undefined') return

    const storage = getSafeStorage()
    storage.removeItem('auth_token')
    storage.removeItem('refresh_token')
  }

  /**
   * Récupère l'adresse IP du client (côté client uniquement)
   * En environnement serveur, retourne une valeur par défaut
   */
  private async getClientIpAddress(): Promise<string> {
    if (typeof window === 'undefined') {
      return 'server-side-request'
    }

    try {
      // Tentative de récupération de l'IP via une API publique
      // En production, vous pourriez vouloir utiliser votre propre service
      const response = await fetch('https://api.ipify.org?format=json', {
        timeout: 5000,
      } as RequestInit)

      if (response.ok) {
        const data = await response.json()
        return data.ip || 'unknown'
      }
    } catch (error) {
      console.warn('Failed to get client IP address:', error)
    }

    // Fallback: utiliser une valeur par défaut
    return 'client-side-unknown'
  }

  /**
   * Vérifie la validité du token JWT
   */
  private isTokenValid(): boolean {
    const token = this.getAuthToken()
    if (!token) return false

    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      return payload.exp * 1000 > Date.now()
    } catch {
      return false
    }
  }

  /**
   * Requête HTTP avec gestion d'erreur avancée et retry logic
   */
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    retryCount = 0
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`
    const maxRetries = 3

    // Vérification et rafraîchissement automatique du token
    if (
      !endpoint.includes('/auth/') &&
      !this.isTokenValid() &&
      this.getRefreshToken()
    ) {
      try {
        await this.refreshToken()
      } catch (error) {
        console.warn('Token refresh failed, redirecting to login')
        this.clearTokens()
        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }
      }
    }

    const defaultHeaders = this.getSecurityHeaders(
      !endpoint.includes('/auth/login') && !endpoint.includes('/auth/register')
    )

    const requestOptions: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.timeout)

    try {
      const response = await fetch(url, {
        ...requestOptions,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      // Gestion du rate limiting selon le guide
      if (response.status === 429) {
        const retryAfter = parseInt(
          response.headers.get('X-RateLimit-RetryAfter') || '60'
        )

        const rateLimitInfo: RateLimitInfo = {
          remaining: 0,
          reset: Date.now() + retryAfter * 1000,
          total: parseInt(response.headers.get('X-RateLimit-Limit') || '100'),
        }

        // Retry automatique avec backoff exponentiel
        if (retryCount < maxRetries) {
          const delay = Math.min(1000 * Math.pow(2, retryCount), 10000)
          await new Promise(resolve => setTimeout(resolve, delay))
          return this.makeRequest<T>(endpoint, options, retryCount + 1)
        }

        throw new PublimatikApiError({
          code: 'RATE_LIMIT_EXCEEDED',
          message: `Rate limit exceeded. Retry after ${retryAfter} seconds`,
          timestamp: new Date().toISOString(),
          requestId: defaultHeaders['X-Request-ID'],
        })
      }

      let responseData: any

      try {
        responseData = await response.json()
      } catch {
        responseData = { message: 'Invalid JSON response' }
      }

      if (!response.ok) {
        // Gestion des erreurs standardisées selon le guide
        const errorResponse = responseData as ApiErrorResponse
        throw new PublimatikApiError(
          errorResponse.error || {
            code: `HTTP_${response.status}`,
            message: responseData.message || 'API Error',
            timestamp: new Date().toISOString(),
            requestId: defaultHeaders['X-Request-ID'],
          }
        )
      }

      return {
        success: true,
        data: responseData,
        message: responseData.message || 'Success',
      }
    } catch (error) {
      clearTimeout(timeoutId)

      if (error instanceof PublimatikApiError) {
        throw error
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new PublimatikApiError({
          code: 'REQUEST_TIMEOUT',
          message: 'Request timeout',
          timestamp: new Date().toISOString(),
          requestId: defaultHeaders['X-Request-ID'],
        })
      }

      // Retry pour les erreurs réseau transitoires
      if (retryCount < maxRetries && this.isRetryableError(error)) {
        const delay = Math.min(1000 * Math.pow(2, retryCount), 10000)
        await new Promise(resolve => setTimeout(resolve, delay))
        return this.makeRequest<T>(endpoint, options, retryCount + 1)
      }

      throw new PublimatikApiError({
        code: 'NETWORK_ERROR',
        message: 'Network error occurred',
        details: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
        requestId: defaultHeaders['X-Request-ID'],
      })
    }
  }

  /**
   * Détermine si une erreur est récupérable (retry possible)
   */
  private isRetryableError(error: any): boolean {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return true
    }
    if (error.status >= 500 && error.status < 600) {
      return true
    }
    return false
  }

  // ========== AUTHENTIFICATION ==========

  /**
   * Inscription - POST /api/auth/register
   */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await this.makeRequest<AuthResponse>(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    )

    if (response.data?.token) {
      this.storeTokens(response.data.token, response.data.refreshToken)
    }

    return response.data!
  }

  /**
   * Connexion - POST /api/auth/login
   */
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await this.makeRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    })

    if (response.data?.token) {
      this.storeTokens(response.data.token, response.data.refreshToken)
    }

    return response.data!
  }

  /**
   * Rafraîchissement du token - POST /api/auth/refresh-token
   */
  async refreshToken(): Promise<AuthResponse> {
    const refreshToken = this.getRefreshToken()

    if (!refreshToken) {
      throw new PublimatikApiError({
        code: 'AUTH_001',
        message: 'Token de rafraîchissement manquant',
        timestamp: new Date().toISOString(),
        requestId: generateRequestId(),
      })
    }

    const refreshData: RefreshTokenRequest = {
      refreshToken,
      userAgent:
        typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
      ipAddress: await this.getClientIpAddress(),
    }

    const response = await this.makeRequest<AuthResponse>(
      '/api/auth/refresh-token',
      {
        method: 'POST',
        body: JSON.stringify(refreshData),
      }
    )

    if (response.data?.token) {
      this.storeTokens(response.data.token, response.data.refreshToken)
    }

    return response.data!
  }

  /**
   * Déconnexion - POST /api/auth/logout
   */
  async logout(): Promise<void> {
    const refreshToken = this.getRefreshToken()

    if (!refreshToken) {
      console.warn('No refresh token found for logout')
      this.clearTokens()
      return
    }

    try {
      const logoutData: LogoutRequest = {
        refreshToken,
        userAgent:
          typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
        ipAddress: await this.getClientIpAddress(),
      }

      await this.makeRequest('/api/auth/logout', {
        method: 'POST',
        body: JSON.stringify(logoutData),
      })
    } catch (error) {
      console.warn('Logout request failed:', error)
      // Continue with clearing tokens even if the API call fails
    } finally {
      this.clearTokens()
    }
  }

  /**
   * Déconnexion sécurisée complète avec nettoyage des cookies et sessions
   */
  async secureLogout(): Promise<void> {
    try {
      // 1. Appeler la déconnexion API standard
      await this.logout()
    } catch (error) {
      console.warn('API logout failed, continuing with secure cleanup:', error)
    }

    // 2. Importer et utiliser la déconnexion sécurisée
    const { secureLogout } = await import('@/lib/secure-logout')
    await secureLogout({
      redirectTo: '/login',
      showMessage: true,
      message: 'Déconnexion sécurisée...',
      forceReload: true,
    })
  }

  // ========== GESTION UTILISATEURS ==========

  /**
   * Profil utilisateur - GET /api/users/profile
   */
  async getUserProfile(): Promise<UserProfileResponse> {
    const response =
      await this.makeRequest<UserProfileResponse>('/api/users/profile')
    return response.data!
  }

  // ========== POSTS ==========

  /**
   * Liste des posts - GET /api/posts
   */
  async getPosts(params?: PostsQueryParams): Promise<PagedPostsResponse> {
    const queryString = params ? this.buildQueryString(params) : ''
    const response = await this.makeRequest<PagedPostsResponse>(
      `/api/posts${queryString}`
    )
    return response.data!
  }

  /**
   * Créer un post - POST /api/posts
   */
  async createPost(data: CreatePostRequest): Promise<PostDto> {
    const response = await this.makeRequest<PostDto>('/api/posts', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return response.data!
  }

  /**
   * Récupérer un post - GET /api/posts/{id}
   */
  async getPost(id: string): Promise<PostDto> {
    const response = await this.makeRequest<PostDto>(`/api/posts/${id}`)
    return response.data!
  }

  /**
   * Mettre à jour un post - PUT /api/posts/{id}
   */
  async updatePost(
    id: string,
    data: Partial<CreatePostRequest>
  ): Promise<PostDto> {
    const response = await this.makeRequest<PostDto>(`/api/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    return response.data!
  }

  /**
   * Supprimer un post - DELETE /api/posts/{id}
   */
  async deletePost(id: string): Promise<void> {
    await this.makeRequest(`/api/posts/${id}`, { method: 'DELETE' })
  }

  // ========== MÉDIAS ==========

  /**
   * Upload simple de fichier - POST /api/media/upload/simple
   */
  async uploadFile(
    file: File,
    description?: string,
    tags?: string[],
    category?: string
  ): Promise<MediaUploadResponse> {
    const formData = new FormData()
    formData.append('File', file)
    if (description) formData.append('Description', description)
    if (tags?.length) formData.append('Tags', tags.join(','))
    if (category) formData.append('Category', category)

    const headers = this.getSecurityHeaders()
    delete headers['Content-Type'] // Laisser le navigateur définir le boundary

    const response = await this.makeRequest<MediaUploadResponse>(
      '/api/media/upload/simple',
      {
        method: 'POST',
        body: formData,
        headers,
      }
    )

    return response.data!
  }

  /**
   * Initier upload par chunks - POST /api/media/upload/initiate
   */
  async initiateChunkedUpload(
    data: InitiateUploadRequest
  ): Promise<InitiateUploadResponse> {
    const response = await this.makeRequest<InitiateUploadResponse>(
      '/api/media/upload/initiate',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    )
    return response.data!
  }

  // ========== ABONNEMENTS STRIPE ==========

  /**
   * Statut d'abonnement - GET /api/subscriptions/status
   */
  async getSubscriptionStatus(): Promise<SubscriptionStatusResponse> {
    const response = await this.makeRequest<SubscriptionStatusResponse>(
      '/api/subscriptions/status'
    )
    return response.data!
  }

  /**
   * Créer un abonnement - POST /api/subscriptions/create
   */
  async createSubscription(
    data: CreateStripeSubscriptionDto
  ): Promise<StripeSubscriptionDetailsDto> {
    const response = await this.makeRequest<StripeSubscriptionDetailsDto>(
      '/api/subscriptions/create',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    )
    return response.data!
  }

  /**
   * Vérifier l'accès à une fonctionnalité - GET /api/subscriptions/can-use/{featureName}
   */
  async canUseFeature(featureName: string): Promise<FeatureAccessResponse> {
    const response = await this.makeRequest<FeatureAccessResponse>(
      `/api/subscriptions/can-use/${encodeURIComponent(featureName)}`
    )
    return response.data!
  }

  // ========== ANALYTICS ==========

  /**
   * Dashboard analytics - GET /api/analytics/dashboard
   */
  async getAnalyticsDashboard(
    params?: AnalyticsDashboardParams
  ): Promise<AnalyticsDashboardDto> {
    const queryString = params ? this.buildQueryString(params) : ''
    const response = await this.makeRequest<AnalyticsDashboardDto>(
      `/api/analytics/dashboard${queryString}`
    )
    return response.data!
  }

  // ========== MULTILINGUE ==========

  /**
   * Langues supportées - GET /api/multilingual/languages
   */
  async getSupportedLanguages(): Promise<SupportedLanguage[]> {
    const response = await this.makeRequest<SupportedLanguage[]>(
      '/api/multilingual/languages'
    )
    return response.data!
  }

  /**
   * Traductions - GET /api/multilingual/i18n
   */
  async getTranslations(params: I18nQueryParams): Promise<I18nTranslations> {
    const queryString = this.buildQueryString(params)
    const response = await this.makeRequest<I18nTranslations>(
      `/api/multilingual/i18n${queryString}`
    )
    return response.data!
  }

  // ========== SUPERADMIN ==========

  /**
   * Dashboard SuperAdmin - GET /api/superadmin/dashboard
   */
  async getSuperAdminDashboard(): Promise<SuperAdminDashboardDto> {
    const response = await this.makeRequest<SuperAdminDashboardDto>(
      '/api/superadmin/dashboard'
    )
    return response.data!
  }

  /**
   * Liste des utilisateurs - GET /api/superadmin/users
   */
  async getUsers(params?: UserListRequest): Promise<any> {
    const queryString = params ? this.buildQueryString(params) : ''
    const response = await this.makeRequest(
      `/api/superadmin/users${queryString}`
    )
    return response.data!
  }

  // ========== UTILITAIRES ==========

  /**
   * Construit une query string à partir d'un objet
   */
  private buildQueryString(params: Record<string, any>): string {
    const searchParams = new URLSearchParams()

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(item => searchParams.append(key, String(item)))
        } else {
          searchParams.append(key, String(value))
        }
      }
    })

    const queryString = searchParams.toString()
    return queryString ? `?${queryString}` : ''
  }

  /**
   * Change l'environnement de l'API
   */
  setEnvironment(environment: keyof ApiEnvironmentConfig): void {
    this.environment = environment
    this.baseURL = API_ENVIRONMENTS[environment]
    this.config.baseURL = this.baseURL
  }

  /**
   * Récupère les informations de rate limiting
   */
  getRateLimitInfo(endpoint: string, method: string): any {
    const key = `${method} ${endpoint}` as keyof typeof RATE_LIMITS
    return RATE_LIMITS[key] || null
  }

  /**
   * Valide si une opération peut être effectuée selon le rate limiting
   */
  canMakeRequest(endpoint: string, method: string): boolean {
    const rateLimitInfo = this.getRateLimitInfo(endpoint, method)
    if (!rateLimitInfo) return true

    const key = `rateLimit_${method}_${endpoint}`
    const lastRequests = JSON.parse(
      localStorage.getItem(key) || '[]'
    ) as number[]

    const now = Date.now()
    const windowStart = now - rateLimitInfo.window

    // Supprimer les anciennes requêtes
    const recentRequests = lastRequests.filter(time => time > windowStart)

    return recentRequests.length < rateLimitInfo.limit
  }

  /**
   * Enregistre une requête pour le rate limiting local
   */
  recordRequest(endpoint: string, method: string): void {
    const key = `rateLimit_${method}_${endpoint}`
    const lastRequests = JSON.parse(
      localStorage.getItem(key) || '[]'
    ) as number[]

    lastRequests.push(Date.now())
    localStorage.setItem(key, JSON.stringify(lastRequests))
  }
}

// Export de l'instance singleton
export const publimatikApi = new PublimatikApiService(
  (process.env.NODE_ENV as keyof ApiEnvironmentConfig) || 'development'
)

export default publimatikApi
export { PublimatikApiError }
