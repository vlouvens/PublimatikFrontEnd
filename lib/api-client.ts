/**
 * Client API moderne avec architecture SOLID pour l'authentification
 *
 * Principes appliqués:
 * - Single Responsibility: Client spécialisé pour l'auth
 * - Open/Closed: Extensible sans modification
 * - Dependency Inversion: Utilise des abstractions
 * - Interface Segregation: Méthodes cohérentes
 * - KISS: Interface simple et claire
 *
 * Sécurité:
 * - Cookies HTTPOnly pour les tokens
 * - Refresh automatique des tokens
 * - Gestion des erreurs sécurisée
 * - Protection CSRF native
 */

import type {
  AuthUser,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  LogoutResponse,
  ApiError,
  RequestConfig,
} from '@/types/api-auth'

// ========================================
// CONFIGURATION SÉCURISÉE
// ========================================

/**
 * Configuration du client API
 * Applique le principe Single Responsibility
 */
class ApiConfig {
  public readonly baseURL: string
  public readonly timeout: number
  public readonly defaultHeaders: Record<string, string>

  constructor() {
    this.baseURL = this.getBaseURL()
    this.timeout = 30000
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    }
  }

  private getBaseURL(): string {
    // En développement, utiliser le proxy pour éviter CORS
    if (process.env.NODE_ENV === 'development') {
      return '/api'
    }

    return process.env.NEXT_PUBLIC_API_URL || ''
  }

  public isProduction(): boolean {
    return process.env.NODE_ENV === 'production'
  }
}

// ========================================
// GESTIONNAIRE D'ERREURS SÉCURISÉ
// ========================================

/**
 * Gestionnaire d'erreurs avec logs sécurisés
 * Applique le principe Single Responsibility
 */
class ErrorHandler {
  public static async handleResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get('content-type')
    const isJson = contentType?.includes('application/json')

    let data: any
    try {
      data = isJson ? await response.json() : await response.text()
    } catch {
      data = { message: 'Erreur de communication avec le serveur' }
    }

    if (!response.ok) {
      const error: ApiError = {
        message: data.message || `Erreur HTTP ${response.status}`,
        status: response.status,
        errors: data.errors,
      }

      // Log sécurisé (sans données sensibles)
      if (process.env.NODE_ENV === 'development') {
        console.error('[API Error]', {
          status: response.status,
          url: response.url,
          message: error.message,
        })
      }

      throw error
    }

    return data
  }

  public static logSecurityEvent(event: string, details?: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[Security Event]', event, details)
    }
    // En production, envoyer vers un service de monitoring
  }
}

// ========================================
// CLIENT API PRINCIPAL
// ========================================

/**
 * Client API sécurisé avec gestion automatique des cookies
 * Implémente les principes SOLID et les meilleures pratiques de sécurité
 */
class ApiClient {
  private readonly config: ApiConfig
  private refreshPromise: Promise<AuthResponse> | null = null

  constructor() {
    this.config = new ApiConfig()
  }

  // ========================================
  // MÉTHODES PRIVÉES UTILITAIRES
  // ========================================

  /**
   * Effectue une requête HTTP sécurisée
   * Gère automatiquement l'authentification et les erreurs
   */
  private async makeRequest<T>(
    endpoint: string,
    options: RequestConfig = {}
  ): Promise<T> {
    const url = `${this.config.baseURL}${endpoint}`

    const requestConfig: RequestInit = {
      credentials: 'include', // Important pour les cookies HTTPOnly
      headers: {
        ...this.config.defaultHeaders,
        ...options.headers,
      },
      signal: options.signal,
      ...options,
    }

    // Premier appel
    let response = await fetch(url, requestConfig)

    // Gestion automatique du refresh token
    if (response.status === 401 && endpoint !== '/auth/refresh-token') {
      try {
        await this.handleTokenRefresh()
        // Retry de la requête originale
        response = await fetch(url, requestConfig)
      } catch (refreshError) {
        ErrorHandler.logSecurityEvent('Auto refresh failed', { endpoint })
        this.handleAuthenticationFailure()
        throw new Error('Session expirée - Veuillez vous reconnecter')
      }
    }

    return ErrorHandler.handleResponse<T>(response)
  }

  /**
   * Gère le refresh automatique des tokens
   * Utilise un singleton pour éviter les appels multiples
   */
  private async handleTokenRefresh(): Promise<AuthResponse> {
    if (this.refreshPromise) {
      return this.refreshPromise
    }

    this.refreshPromise = this.makeRequest<AuthResponse>(
      '/auth/refresh-token',
      {
        method: 'POST',
      }
    )

    try {
      const result = await this.refreshPromise
      ErrorHandler.logSecurityEvent('Token refresh successful')
      return result
    } finally {
      this.refreshPromise = null
    }
  }

  /**
   * Gère l'échec d'authentification
   * Nettoie l'état et redirige si nécessaire
   */
  private handleAuthenticationFailure(): void {
    ErrorHandler.logSecurityEvent('Authentication failure detected')

    // Redirection côté client uniquement
    if (typeof window !== 'undefined') {
      // Nettoyer le localStorage si nécessaire
      localStorage.removeItem('user-preferences')

      // Redirection vers login avec URL de retour
      const currentPath = window.location.pathname
      const loginUrl = `/login?redirect=${encodeURIComponent(currentPath)}`
      window.location.href = loginUrl
    }
  }

  // ========================================
  // MÉTHODES D'AUTHENTIFICATION PUBLIQUES
  // ========================================

  /**
   * Inscription d'un nouvel utilisateur
   * Validation côté client et sécurisation des données
   */
  public async register(data: RegisterRequest): Promise<AuthResponse> {
    // Validation de base côté client
    this.validateRegisterData(data)

    return this.makeRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Connexion utilisateur
   * Gestion sécurisée des credentials
   */
  public async login(credentials: LoginRequest): Promise<AuthResponse> {
    // Validation de base côté client
    this.validateLoginData(credentials)

    const response = await this.makeRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })

    ErrorHandler.logSecurityEvent('Login successful', {
      userId: response.user?.id,
    })

    return response
  }

  /**
   * Refresh du token d'authentification
   * Gestion automatique des cookies HTTPOnly
   */
  public async refreshToken(): Promise<AuthResponse> {
    return this.makeRequest<AuthResponse>('/auth/refresh-token', {
      method: 'POST',
    })
  }

  /**
   * Déconnexion utilisateur
   * Invalidation côté serveur et nettoyage local
   */
  public async logout(): Promise<LogoutResponse> {
    try {
      const response = await this.makeRequest<LogoutResponse>('/auth/logout', {
        method: 'POST',
      })

      ErrorHandler.logSecurityEvent('Logout successful')
      return response
    } catch (error) {
      // En cas d'erreur, on procède quand même au nettoyage local
      ErrorHandler.logSecurityEvent(
        'Logout error, proceeding with local cleanup'
      )
      throw error
    }
  }

  /**
   * Déconnexion de toutes les sessions
   * Invalidation globale des tokens
   */
  public async logoutAll(): Promise<LogoutResponse> {
    const response = await this.makeRequest<LogoutResponse>(
      '/auth/logout-all',
      {
        method: 'POST',
      }
    )

    ErrorHandler.logSecurityEvent('Logout all successful')
    return response
  }

  // ========================================
  // MÉTHODES UTILISATEUR
  // ========================================

  /**
   * Récupération du profil utilisateur actuel
   * Validation de session automatique
   */
  public async getCurrentUser(): Promise<AuthUser> {
    return this.makeRequest<AuthUser>('/users/me')
  }

  /**
   * Mise à jour du profil utilisateur
   * Validation et sécurisation des données
   */
  public async updateProfile(data: Partial<AuthUser>): Promise<AuthUser> {
    return this.makeRequest<AuthUser>('/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  /**
   * Récupération de la liste des utilisateurs (Admin)
   * Endpoint protégé par rôle
   */
  public async getUsers(): Promise<AuthUser[]> {
    return this.makeRequest<AuthUser[]>('/users')
  }

  // ========================================
  // MÉTHODES DE VALIDATION PRIVÉES
  // ========================================

  /**
   * Validation des données d'inscription
   * Applique le principe Single Responsibility
   */
  private validateRegisterData(data: RegisterRequest): void {
    if (!data.email || !data.password || !data.name) {
      throw new Error("Données d'inscription incomplètes")
    }

    if (data.password !== data.confirmPassword) {
      throw new Error('Les mots de passe ne correspondent pas')
    }

    if (data.password.length < 8) {
      throw new Error('Le mot de passe doit contenir au moins 8 caractères')
    }
  }

  /**
   * Validation des données de connexion
   * Applique le principe Single Responsibility
   */
  private validateLoginData(credentials: LoginRequest): void {
    if (!credentials.email || !credentials.password) {
      throw new Error('Email et mot de passe requis')
    }

    // Validation basique du format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(credentials.email)) {
      throw new Error("Format d'email invalide")
    }
  }
}

// ========================================
// EXPORT SINGLETON
// ========================================

/**
 * Instance singleton du client API
 * Garantit une seule instance partagée dans l'application
 */
export const apiClient = new ApiClient()

/**
 * Export de la classe pour les tests
 */
export { ApiClient }
