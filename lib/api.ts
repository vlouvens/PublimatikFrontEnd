import {
  ApiResponse,
  ApiConfig,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  RateLimitInfo,
} from '@/types/auth'
import { getSafeStorage } from '@/lib/safeStorage'
import { getCookie } from '@/lib/cookie-utils'

// ========================================
// CONSTANTS ET CONFIGURATION
// ========================================

/**
 * Configuration des environnements API
 * Applique le principe Single Responsibility - sépare la config métier
 */
const API_ENVIRONMENTS = {
  development: 'http://localhost:5001', // CORRECTION: Port 5001 au lieu de 3000
  staging: 'https://api-staging.publimatik.com',
  production: 'https://api.publimatik.com',
} as const

/**
 * Endpoints d'authentification exemptés de token
 * Applique le principe DRY - centralise les endpoints publics
 */
const PUBLIC_AUTH_ENDPOINTS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh-token',
] as const

/**
 * Configuration par défaut des requêtes
 * Applique le principe KISS - configuration simple et centralisée
 */
const DEFAULT_CONFIG = {
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'User-Agent': 'Publimatik-Frontend/1.0.0',
  },
} as const

// ========================================
// TYPES ET INTERFACES
// ========================================

/**
 * Interface stricte pour les tokens d'authentification
 * Applique TypeScript strict mode - types explicites et non-null
 */
interface AuthTokens {
  readonly accessToken: string | null
  readonly refreshToken: string | null
}

/**
 * Interface pour les options de requête enrichies
 * Étend RequestInit avec des options spécifiques à notre API
 */
interface ExtendedRequestInit extends RequestInit {
  skipAuth?: boolean
  retryCount?: number
}

/**
 * Type pour les environnements supportés
 */
type Environment = keyof typeof API_ENVIRONMENTS

// ========================================
// SERVICE API PRINCIPAL
// ========================================

/**
 * Service API principal avec architecture SOLID
 *
 * Responsabilités:
 * - Gestion centralisée des requêtes HTTP
 * - Authentification automatique avec tokens JWT
 * - Gestion des erreurs et retry automatique
 * - Support du refresh token transparent
 *
 * Principes appliqués:
 * - Single Responsibility: chaque méthode a une responsabilité claire
 * - Open/Closed: extensible sans modification du code existant
 * - Dependency Inversion: dépend des abstractions (interfaces)
 * - Interface Segregation: interfaces spécifiques et cohérentes
 */
class ApiService {
  private readonly config: ApiConfig
  private readonly baseURL: string
  private readonly timeout: number

  // Injection de dépendance implicite via le pattern Singleton
  constructor() {
    this.baseURL = this.determineBaseURL()
    this.timeout = this.parseTimeout()
    this.config = this.createConfig()

    // Log de configuration en mode développement
    if (this.isDevelopment()) {
      // eslint-disable-next-line no-console
      console.info('[ApiService] Initialized with baseURL:', this.baseURL)
    }
  }

  // ========================================
  // MÉTHODES DE CONFIGURATION (PRIVATE)
  // ========================================

  /**
   * Détermine l'URL de base selon l'environnement
   * Applique le principe Single Responsibility
   */
  private determineBaseURL(): string {
    const authMode = this.getAuthMode()

    if (authMode === 'fallback') {
      // Mode fallback: API Next.js local
      return this.isServerSide()
        ? 'http://localhost:3000'
        : window.location.origin
    }

    // Mode backend: utiliser un proxy local en DEV pour éviter le CORS
    if (!this.isServerSide() && process.env.NODE_ENV !== 'production') {
      // Les appels du navigateur vers /backend/... seront réécrits vers http://localhost:5000
      return '/backend'
    }

    // SSR et production: appeler directement le backend
    return (
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      process.env.API_BASE_URL ||
      API_ENVIRONMENTS.development
    )
  }

  /**
   * Parse le timeout depuis les variables d'environnement
   * Applique la validation stricte des entrées
   */
  private parseTimeout(): number {
    const timeoutStr =
      process.env.NEXT_PUBLIC_API_TIMEOUT ||
      process.env.API_TIMEOUT ||
      String(DEFAULT_CONFIG.timeout)

    const timeout = parseInt(timeoutStr, 10)

    // Validation stricte: timeout doit être positif
    if (isNaN(timeout) || timeout <= 0) {
      console.warn(
        '[ApiService] Invalid timeout, using default:',
        DEFAULT_CONFIG.timeout
      )
      return DEFAULT_CONFIG.timeout
    }

    return timeout
  }

  /**
   * Crée la configuration API
   * Applique le principe Immutability
   */
  private createConfig(): ApiConfig {
    return Object.freeze({
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: { ...DEFAULT_CONFIG.headers },
    })
  }

  // ========================================
  // MÉTHODES UTILITAIRES (PRIVATE)
  // ========================================

  /**
   * Vérifie si on est en mode développement
   * Utilitaire pour le logging conditionnel
   */
  private isDevelopment(): boolean {
    return process.env.NODE_ENV !== 'production'
  }

  /**
   * Vérifie si on est côté serveur
   * Nécessaire pour la gestion SSR/SSG
   */
  private isServerSide(): boolean {
    return typeof window === 'undefined'
  }

  /**
   * Récupère le mode d'authentification
   * Centralise la logique de configuration
   */
  private getAuthMode(): string {
    return (
      process.env.NEXT_PUBLIC_AUTH_MODE || process.env.AUTH_MODE || 'backend'
    )
  }

  /**
   * Vérifie si un endpoint nécessite une authentification
   * Applique le principe Open/Closed - facilement extensible
   */
  private requiresAuth(endpoint: string): boolean {
    return !PUBLIC_AUTH_ENDPOINTS.some(publicEndpoint =>
      endpoint.includes(publicEndpoint)
    )
  }

  /**
   * Log sécurisé pour le débogage
   * Masque les informations sensibles
   */
  private secureLog(message: string, data?: any): void {
    if (!this.isDevelopment()) return

    if (data && typeof data === 'object') {
      // Masquer les tokens dans les logs
      const sanitized = { ...data }
      if (sanitized.token)
        // eslint-disable-next-line prefer-template
        sanitized.token = sanitized.token.substring(0, 10) + '...'
      if (sanitized.refreshToken) sanitized.refreshToken = '[HIDDEN]'
      // eslint-disable-next-line no-console
      console.debug(message, sanitized)
    } else {
      // eslint-disable-next-line no-console
      console.debug(message, data)
    }
  }

  // ========================================
  // GESTION DES TOKENS (PRIVATE)
  // ========================================

  /**
   * Récupère les tokens d'authentification
   * Applique le principe Single Responsibility
   */
  private getTokens(): AuthTokens {
    if (this.isServerSide()) {
      return { accessToken: null, refreshToken: null }
    }

    // 1) Tente de lire dans les cookies (si non httpOnly)
    //    Permet de fonctionner quand le backend gère l'auth via cookies
    const cookieAccess = getCookie('access_token')
    const cookieRefresh = getCookie('refresh_token')

    if (cookieAccess || cookieRefresh) {
      return {
        accessToken: cookieAccess,
        refreshToken: cookieRefresh,
      }
    }

    // 2) Fallback: localStorage sécurisé
    const storage = getSafeStorage()
    return {
      accessToken: storage.getItem('access_token'),
      refreshToken: storage.getItem('refresh_token'),
    }
  }

  /**
   * Stocke les tokens de manière sécurisée
   * Applique le principe de sécurité par défaut
   */
  private storeTokens(accessToken: string, refreshToken?: string): void {
    if (this.isServerSide()) {
      console.warn('[ApiService] Cannot store tokens on server side')
      return
    }

    const storage = getSafeStorage()

    try {
      storage.setItem('access_token', accessToken)
      if (refreshToken) {
        storage.setItem('refresh_token', refreshToken)
      }

      this.secureLog('[ApiService] Tokens stored successfully')
    } catch (error) {
      console.error('[ApiService] Failed to store tokens:', error)
      throw new CustomApiError({
        message: "Échec de la sauvegarde des tokens d'authentification",
        status: 500,
      })
    }
  }

  /**
   * Supprime tous les tokens
   * Nettoyage sécurisé lors de la déconnexion
   */
  private clearTokens(): void {
    if (this.isServerSide()) return

    const storage = getSafeStorage()

    try {
      storage.removeItem('access_token')
      storage.removeItem('refresh_token')

      this.secureLog('[ApiService] Tokens cleared successfully')
    } catch (error) {
      console.error('[ApiService] Failed to clear tokens:', error)
    }
  }

  /**
   * Vérifie la validité d'un token JWT
   * Applique la validation stricte sans dépendances externes
   */
  private isTokenValid(token: string): boolean {
    if (!token || typeof token !== 'string') return false

    try {
      // Parse du payload JWT (format: header.payload.signature)
      const parts = token.split('.')
      if (parts.length !== 3) return false

      const payload = JSON.parse(atob(parts[1]))

      // Vérification stricte de l'expiration
      if (!payload.exp || typeof payload.exp !== 'number') return false

      const now = Math.floor(Date.now() / 1000)
      return payload.exp > now
    } catch (error) {
      this.secureLog('[ApiService] Token validation failed:', error)
      return false
    }
  }

  // ========================================
  // MÉTHODES DE REQUÊTE (PRIVATE)
  // ========================================

  /**
   * Prépare les headers de requête avec authentification
   * Applique le principe DRY - logique centralisée
   */
  private prepareHeaders(
    endpoint: string,
    customHeaders?: HeadersInit
  ): HeadersInit {
    const headers: Record<string, string> = {
      ...this.config.headers,
    }

    // Fusion des headers personnalisés
    if (customHeaders) {
      if (customHeaders instanceof Headers) {
        customHeaders.forEach((value, key) => {
          headers[key] = value
        })
      } else {
        Object.assign(headers, customHeaders)
      }
    }

    // Ajout conditionnel du token d'authentification
    if (this.requiresAuth(endpoint)) {
      const { accessToken } = this.getTokens()

      if (accessToken && this.isTokenValid(accessToken)) {
        headers.Authorization = `Bearer ${accessToken}`
      }
    }

    return headers
  }

  /**
   * Gère les erreurs HTTP de manière centralisée
   * Applique le principe Single Responsibility
   */
  private async handleHttpError(
    response: Response,
    endpoint: string
  ): Promise<never> {
    let errorData: any = {}

    try {
      errorData = await response.json()
    } catch {
      // Si la réponse n'est pas JSON, utiliser le texte
      errorData = { message: response.statusText }
    }

    // Gestion spécifique de l'erreur 401 (Non autorisé)
    if (response.status === 401 && this.requiresAuth(endpoint)) {
      this.secureLog('[ApiService] 401 error - attempting token refresh')
      throw new CustomApiError({
        message: "Token d'authentification invalide ou expiré",
        status: 401,
      })
    }

    // Gestion du rate limiting (429)
    if (response.status === 429) {
      const rateLimitInfo: RateLimitInfo = {
        remaining: parseInt(
          response.headers.get('X-RateLimit-Remaining') || '0'
        ),
        reset: parseInt(response.headers.get('X-RateLimit-Reset') || '0'),
        total: parseInt(response.headers.get('X-RateLimit-Limit') || '0'),
      }

      throw new CustomApiError({
        message: 'Trop de tentatives. Veuillez réessayer plus tard.',
        status: 429,
        rateLimitInfo,
      })
    }

    // Erreur générique
    throw new CustomApiError({
      message: errorData.message || 'Une erreur est survenue',
      status: response.status,
      errors: errorData.errors,
    })
  }

  /**
   * Effectue une requête HTTP avec retry automatique
   * Applique le principe de résilience et de robustesse
   */
  private async executeRequest<T>(
    endpoint: string,
    options: ExtendedRequestInit = {}
  ): Promise<ApiResponse<T>> {
    const { skipAuth = false, retryCount = 0, ...fetchOptions } = options
    const url = `${this.baseURL}${endpoint}`
    // const maxRetries = 1 // Un seul retry pour éviter les boucles (unused for now)

    // Préparation de la requête
    const headers = skipAuth
      ? { ...this.config.headers, ...fetchOptions.headers }
      : this.prepareHeaders(endpoint, fetchOptions.headers)

    const requestOptions: RequestInit = {
      ...fetchOptions,
      headers,
      // IMPORTANT: inclure les cookies (httpOnly) envoyés par le backend
      credentials: 'include',
    }

    // Configuration du timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.timeout)

    try {
      this.secureLog(`[ApiService] ${fetchOptions.method || 'GET'} ${url}`, {
        headers: Object.fromEntries(
          Object.entries(headers).filter(([key]) => key !== 'Authorization')
        ),
      })

      const response = await fetch(url, {
        ...requestOptions,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      // Gestion des erreurs HTTP
      if (!response.ok) {
        // Tentative de refresh token pour les erreurs 401
        if (
          response.status === 401 &&
          retryCount === 0 &&
          this.requiresAuth(endpoint)
        ) {
          try {
            await this.refreshToken()
            // Retry de la requête originale avec le nouveau token
            return this.executeRequest(endpoint, { ...options, retryCount: 1 })
          } catch (refreshError) {
            this.secureLog('[ApiService] Token refresh failed:', refreshError)
            // Continuer avec l'erreur 401 originale
          }
        }

        await this.handleHttpError(response, endpoint)
      }

      // Parsing de la réponse
      const data = await response.json()

      this.secureLog('[ApiService] Request successful', {
        status: response.status,
        hasData: !!data,
      })

      return {
        success: true,
        data: data.data || data,
        message: data.message,
      }
    } catch (error) {
      clearTimeout(timeoutId)

      // Re-throw des erreurs personnalisées
      if (error instanceof CustomApiError) {
        throw error
      }

      // Gestion des erreurs d'abort (timeout)
      if ((error as any).name === 'AbortError') {
        throw new CustomApiError({
          message: 'La requête a expiré. Veuillez réessayer.',
          status: 408,
        })
      }

      // Erreur réseau générique
      this.secureLog('[ApiService] Network error:', error)
      throw new CustomApiError({
        message: 'Erreur de connexion. Vérifiez votre connexion internet.',
        status: 0,
      })
    }
  }

  // ========================================
  // MÉTHODES D'AUTHENTIFICATION (PUBLIC)
  // ========================================

  /**
   * Enregistrement d'un nouvel utilisateur
   * Applique la validation stricte des données d'entrée
   */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    // Validation des données d'entrée
    if (!data.email || !data.password || !data.name) {
      throw new CustomApiError({
        message: "Données d'inscription incomplètes",
        status: 400,
      })
    }

    const response = await this.executeRequest<AuthResponse>(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(data),
        skipAuth: true, // Pas d'auth nécessaire pour l'inscription
      }
    )

    // Stockage automatique des tokens
    if (response.data?.token) {
      this.storeTokens(response.data.token, response.data.refreshToken)
    }

    return response.data!
  }

  /**
   * Connexion utilisateur
   * Gestion sécurisée des credentials
   */
  async login(data: LoginRequest): Promise<AuthResponse> {
    // Validation des données d'entrée
    if (!data.email || !data.password) {
      throw new CustomApiError({
        message: 'Email et mot de passe requis',
        status: 400,
      })
    }

    const response = await this.executeRequest<AuthResponse>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(data),
        skipAuth: true, // Pas d'auth nécessaire pour la connexion
      }
    )

    // Stockage automatique des tokens
    if (response.data?.token) {
      this.storeTokens(response.data.token, response.data.refreshToken)
    }

    return response.data!
  }

  /**
   * Rafraîchissement du token d'authentification
   * Méthode critique pour la sécurité - implémentation robuste
   */
  async refreshToken(): Promise<AuthResponse> {
    const { refreshToken } = this.getTokens()

    try {
      // Requête directe pour éviter les boucles infinies
      const url = `${this.baseURL}/api/auth/refresh-token`

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        // IMPORTANT: inclure les cookies pour que le backend lise/supprime
        // d'éventuels cookies httpOnly (refresh, access, etc.)
        credentials: 'include',
        body: JSON.stringify({
          // Si les cookies sont httpOnly, `refreshToken` peut être null ici.
          // Le backend lira alors le cookie directement.
          ...(refreshToken ? { refreshToken } : {}),
          token: this.getTokens().accessToken || undefined,
        }),
      })

      if (!response.ok) {
        this.clearTokens() // Nettoyage en cas d'échec

        let errorMessage = 'Échec du rafraîchissement du token'
        try {
          const errorData = await response.json()
          errorMessage = errorData.message || errorMessage
        } catch {
          // Ignore les erreurs de parsing JSON
        }

        throw new CustomApiError({
          message: errorMessage,
          status: response.status,
        })
      }

      const data = await response.json()
      const result = data.data || data

      // Certains backends ne renvoient pas toujours `token` dans le body
      // s'ils déposent un cookie httpOnly. On ne force pas l'échec dans ce cas.
      // On met à jour le stockage seulement si un token explicite est fourni.
      if (
        !result.token &&
        !Array.isArray(result) &&
        typeof result !== 'string'
      ) {
        // Pas de token dans la réponse: rien à stocker côté client
      }

      // Stockage du nouveau token
      if (result.token) {
        this.storeTokens(result.token, result.refreshToken)
      }

      this.secureLog('[ApiService] Token refreshed successfully')
      return result
    } catch (error) {
      this.clearTokens() // Nettoyage en cas d'erreur

      if (error instanceof CustomApiError) {
        throw error
      }

      throw new CustomApiError({
        message: 'Erreur lors du rafraîchissement du token',
        status: 500,
      })
    }
  }

  /**
   * Déconnexion utilisateur
   * Nettoyage sécurisé côté client et serveur
   */
  async logout(refreshToken?: string): Promise<void> {
    const { refreshToken: storedRefreshToken, accessToken } = this.getTokens()
    const tokenToUse = refreshToken || storedRefreshToken || undefined

    try {
      // Toujours tenter la déconnexion côté serveur
      await this.executeRequest('/api/auth/logout', {
        method: 'POST',
        // Inclut refresh + access token si disponibles; le backend peut aussi s'appuyer sur les cookies httpOnly
        body: JSON.stringify({
          ...(tokenToUse ? { refreshToken: tokenToUse } : {}),
          ...(accessToken ? { token: accessToken } : {}),
        }),
      })
    } catch (error) {
      // Log l'erreur mais continue le nettoyage local
      this.secureLog('[ApiService] Server logout failed:', error)
    } finally {
      // Nettoyage local obligatoire
      this.clearTokens()
    }
  }

  // ========================================
  // MÉTHODES GÉNÉRIQUES (PUBLIC)
  // ========================================

  /**
   * Requête GET générique
   * Interface simple pour les requêtes de lecture
   */
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.executeRequest<T>(endpoint, { method: 'GET' })
  }

  /**
   * Requête POST générique
   * Interface simple pour la création de ressources
   */
  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.executeRequest<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  /**
   * Requête PUT générique
   * Interface simple pour la mise à jour de ressources
   */
  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.executeRequest<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  /**
   * Requête DELETE générique
   * Interface simple pour la suppression de ressources
   */
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.executeRequest<T>(endpoint, { method: 'DELETE' })
  }

  // ========================================
  // MÉTHODES AVANCÉES (PUBLIC)
  // ========================================

  /**
   * Upload de fichier avec support multipart/form-data
   * Gestion sécurisée des uploads
   */
  async uploadFile<T>(
    endpoint: string,
    file: File,
    additionalData?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    // Validation du fichier
    if (!file || !(file instanceof File)) {
      throw new CustomApiError({
        message: 'Fichier invalide ou manquant',
        status: 400,
      })
    }

    const formData = new FormData()
    formData.append('file', file)

    // Ajout des données additionnelles
    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        if (typeof value === 'string') {
          formData.append(key, value)
        }
      })
    }

    // Headers spécifiques pour l'upload (pas de Content-Type pour FormData)
    const headers = this.prepareHeaders(endpoint)
    delete (headers as any)['Content-Type'] // Laisse le navigateur définir le boundary

    return this.executeRequest<T>(endpoint, {
      method: 'POST',
      body: formData,
      headers,
    })
  }

  /**
   * Vérifie la validité du token actuel
   * Utilitaire pour les guards et middlewares
   */
  isAuthenticated(): boolean {
    const { accessToken } = this.getTokens()
    return accessToken !== null && this.isTokenValid(accessToken)
  }

  /**
   * Configure l'environnement API
   * Utilitaire pour les tests et la configuration dynamique
   */
  setEnvironment(env: Environment): void {
    if (!API_ENVIRONMENTS[env]) {
      throw new Error(`Environnement non supporté: ${env}`)
    }

    // Note: Nécessite une réinstanciation pour prendre effet
    // En production, cette méthode ne devrait pas être utilisée
    this.secureLog('[ApiService] Environment change requested:', env)
    console.warn(
      '[ApiService] setEnvironment requires service restart to take effect'
    )
  }
}

// ========================================
// CLASSE D'ERREUR PERSONNALISÉE
// ========================================

/**
 * Classe d'erreur API personnalisée
 * Étend Error avec des informations spécifiques à l'API
 *
 * Applique le principe de spécialisation:
 * - Messages d'erreur structurés
 * - Codes de statut HTTP
 * - Informations de rate limiting
 * - Erreurs de validation détaillées
 */
class CustomApiError extends Error {
  public readonly status: number
  public readonly errors?: Record<string, string[]>
  public readonly rateLimitInfo?: RateLimitInfo
  public readonly timestamp: string

  constructor({
    message,
    status,
    errors,
    rateLimitInfo,
  }: {
    message: string
    status: number
    errors?: Record<string, string[]>
    rateLimitInfo?: RateLimitInfo
  }) {
    super(message)

    // Configuration stricte de l'erreur
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
    this.rateLimitInfo = rateLimitInfo
    this.timestamp = new Date().toISOString()

    // Support des stack traces dans V8
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, CustomApiError)
    }
  }

  /**
   * Sérialisation JSON sécurisée
   * Évite la fuite d'informations sensibles
   */
  toJSON(): object {
    return {
      name: this.name,
      message: this.message,
      status: this.status,
      timestamp: this.timestamp,
      ...(this.errors && { errors: this.errors }),
      ...(this.rateLimitInfo && { rateLimitInfo: this.rateLimitInfo }),
    }
  }
}

// ========================================
// EXPORTS
// ========================================

// Export de l'instance singleton (pattern Singleton)
export const apiService = new ApiService()

// Export par défaut pour l'import simple
export default apiService

// Export de la classe d'erreur avec alias
export { CustomApiError as ApiError }

// Export des types pour la réutilisation
export type { AuthTokens, ExtendedRequestInit, Environment }
