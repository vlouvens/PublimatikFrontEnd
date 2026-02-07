/**
 * Types TypeScript complets pour l'intégration API d'authentification
 *
 * Principes appliqués:
 * - Single Responsibility: Types spécifiques à l'authentification
 * - Interface Segregation: Interfaces cohérentes et spécialisées
 * - Type Safety: Validation stricte TypeScript
 */

// ========================================
// TYPES DE REQUÊTES
// ========================================

export interface RegisterRequest {
  name: string
  email: string
  password: string
  confirmPassword: string
  company?: string
  language?: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RefreshTokenRequest {
  // Pas de propriétés - le token est lu depuis les cookies HTTPOnly
}

// ========================================
// TYPES DE RÉPONSES
// ========================================

export interface AuthUser {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
  company: string | null
  refreshTokenExpiresAt: string
  updatedAt: string
  lastLoginAt: string | null
}

export interface AuthResponse {
  success: boolean
  message: string
  user: AuthUser
  // Note: token et refreshToken ne sont jamais dans la réponse JSON
  // Ils sont stockés automatiquement dans les cookies HTTPOnly
}

export interface LogoutResponse {
  success: boolean
  message: string
}

// ========================================
// TYPES D'ERREURS
// ========================================

export interface ApiError {
  message: string
  status: number
  errors?: Record<string, string[]>
}

export interface ValidationError {
  field: string
  message: string
  code: string
}

// ========================================
// TYPES UTILITAIRES
// ========================================

export interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  headers?: Record<string, string>
  body?: any
  credentials?: RequestCredentials
  signal?: AbortSignal
}

export interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  error: string | null
  login: (credentials: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => Promise<void>
  logoutAll: () => Promise<void>
  refreshAuth: () => Promise<void>
  clearError: () => void
  isAuthenticated: boolean
}

// ========================================
// TYPES POUR LE MIDDLEWARE
// ========================================

export interface ProtectedRoute {
  path: string
  requiredRole?: string
}

export interface SecurityConfig {
  protectedRoutes: ProtectedRoute[]
  publicRoutes: string[]
  adminRoutes: string[]
}

// ========================================
// TYPES POUR LES FORMULAIRES
// ========================================

export interface LoginFormData {
  email: string
  password: string
}

export interface RegisterFormData {
  name: string
  email: string
  password: string
  confirmPassword: string
  company?: string
  acceptTerms: boolean
}

export interface LoginFormErrors {
  email?: string
  password?: string
  general?: string
}

export interface RegisterFormErrors {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
  company?: string
  acceptTerms?: string
  general?: string
}

// ========================================
// CONSTANTES TYPÉES
// ========================================

export const USER_ROLES = {
  USER: 'User',
  ADMIN: 'Admin',
  SUPER_ADMIN: 'SuperAdmin',
} as const

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES]

export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
} as const

export type AuthErrorCode = (typeof AUTH_ERRORS)[keyof typeof AUTH_ERRORS]
