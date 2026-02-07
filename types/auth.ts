// Types pour l'authentification et l'API
export interface RegisterRequest {
  name: string // Requis, 2-255 caractères
  email: string // Requis, format email valide
  password: string // Requis, 8-128 caractères, complexité requise
  company?: string // Optionnel, max 255 caractères
  language?: string // Optionnel, langue préférée
}

export interface LoginRequest {
  email: string // Requis, format email
  password: string // Requis
}

export interface RefreshTokenRequest {
  refreshToken: string // Requis
  userAgent: string // Requis - User agent du client
  ipAddress: string // Requis - Adresse IP du client
}

export interface LogoutRequest {
  refreshToken: string // Requis
  userAgent: string // Requis - User agent du client
  ipAddress: string // Requis - Adresse IP du client
}

export interface AuthUserDto {
  id: string // UUID
  name: string
  email: string
  role: string // "User" | "Admin" | "SuperAdmin"
  createdAt: string // ISO date
  company?: string
  updatedAt?: string
  lastLoginAt?: string
}

export interface AuthResponse {
  success: boolean
  token?: string // JWT access token (expires in 1h)
  refreshToken?: string // Refresh token (expires in 7d)
  user?: AuthUserDto
  expiresAt?: string // ISO date string
  message?: string // Message d'erreur ou de succès
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
  errors?: Record<string, string[]>
}

export interface ApiError {
  message: string
  status: number
  errors?: Record<string, string[]>
}

export interface ApiConfig {
  baseURL: string
  timeout: number
  headers: Record<string, string>
}

export interface ValidationError {
  field: string
  message: string
}

export interface RateLimitInfo {
  remaining: number
  reset: number
  total: number
}

// Types pour la configuration d'environnement
export interface EnvironmentConfig {
  API_BASE_URL: string
  API_TIMEOUT: number
  STRIPE_PUBLISHABLE_KEY: string
  SUPPORTED_LOCALES: string[]
  DEFAULT_LOCALE: string
  MAX_UPLOAD_SIZE: number
  SUPPORTED_FILE_TYPES: string[]
}

// Types pour les rôles utilisateur
export type UserRole = 'User' | 'Admin' | 'SuperAdmin'

// Types pour les états d'authentification
export interface AuthState {
  isAuthenticated: boolean
  user: AuthUserDto | null
  token: string | null
  refreshToken: string | null
  isLoading: boolean
  error: string | null
}

// Re-export types from api for compatibility
export type {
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
} from './api'

// Types pour les actions d'authentification
export type AuthAction =
  | { type: 'AUTH_START' }
  | {
      type: 'AUTH_SUCCESS'
      payload: {
        user: AuthUserDto
        token?: string | null
        refreshToken?: string | null
      }
    }
  | { type: 'AUTH_FAILURE'; payload: string }
  | { type: 'AUTH_LOGOUT' }
  | {
      type: 'AUTH_REFRESH_TOKEN'
      payload: { token?: string | null; refreshToken?: string | null }
    }
  | { type: 'AUTH_RESET_ERROR' }
