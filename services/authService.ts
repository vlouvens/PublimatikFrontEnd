import api from '@/lib/axios'
import { AuthResponse, AuthUserDto, RegisterRequest } from '@/types/auth'

// Centralisation des chemins d'API (facile à ajuster si le backend change)
const AUTH_ENDPOINTS = {
  login: '/api/auth/login',
  logout: '/api/auth/logout',
  register: '/api/auth/register',
  refresh: '/api/auth/refresh-token',
  profile: '/api/auth/profile', // anciennement /api/users/me (qui retournait 404)
} as const

// Types d'erreurs sécurisées pour éviter la fuite d'informations
interface AuthError {
  message: string
  code: string
  statusCode: number
}

// Messages d'erreur sécurisés pour éviter l'énumération des utilisateurs
const SECURE_ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Email ou mot de passe incorrect',
  ACCOUNT_LOCKED: 'Compte temporairement verrouillé. Réessayez plus tard',
  EMAIL_EXISTS: 'Cette adresse email est déjà utilisée',
  VALIDATION_ERROR: 'Données invalides fournies',
  SERVER_ERROR: 'Erreur du serveur. Veuillez réessayer plus tard',
  NETWORK_ERROR: 'Erreur de connexion. Vérifiez votre connexion internet',
  RATE_LIMITED: 'Trop de tentatives. Veuillez patienter avant de réessayer',
} as const

// Fonction pour mapper les erreurs de manière sécurisée
const mapErrorToSecureMessage = (error: any): AuthError => {
  const status = error?.response?.status
  const serverMessage = error?.response?.data?.message || ''
  
  // Log l'erreur complète pour le debugging (côté développement)
  if (process.env.NODE_ENV === 'development') {
    console.error('Auth Error Details:', error)
  }

  switch (status) {
    case 400:
      if (serverMessage.toLowerCase().includes('email')) {
        return {
          message: SECURE_ERROR_MESSAGES.EMAIL_EXISTS,
          code: 'EMAIL_EXISTS',
          statusCode: 400,
        }
      }
      return {
        message: SECURE_ERROR_MESSAGES.VALIDATION_ERROR,
        code: 'VALIDATION_ERROR',
        statusCode: 400,
      }
    case 401:
      return {
        message: SECURE_ERROR_MESSAGES.INVALID_CREDENTIALS,
        code: 'INVALID_CREDENTIALS',
        statusCode: 401,
      }
    case 423:
      return {
        message: SECURE_ERROR_MESSAGES.ACCOUNT_LOCKED,
        code: 'ACCOUNT_LOCKED',
        statusCode: 423,
      }
    case 429:
      return {
        message: SECURE_ERROR_MESSAGES.RATE_LIMITED,
        code: 'RATE_LIMITED',
        statusCode: 429,
      }
    case 500:
    case 502:
    case 503:
    case 504:
      return {
        message: SECURE_ERROR_MESSAGES.SERVER_ERROR,
        code: 'SERVER_ERROR',
        statusCode: status,
      }
    default:
      if (!status) {
        return {
          message: SECURE_ERROR_MESSAGES.NETWORK_ERROR,
          code: 'NETWORK_ERROR',
          statusCode: 0,
        }
      }
      return {
        message: SECURE_ERROR_MESSAGES.SERVER_ERROR,
        code: 'UNKNOWN_ERROR',
        statusCode: status || 500,
      }
  }
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      // Validation côté client pour éviter des requêtes inutiles
      if (!email || !password) {
        throw new Error(SECURE_ERROR_MESSAGES.VALIDATION_ERROR)
      }

      const { data } = await api.post<AuthResponse>(AUTH_ENDPOINTS.login, {
        email: email.trim().toLowerCase(),
        password,
      })

      // Validation de la réponse
      if (!data.success || !data.token || !data.user) {
        throw new Error(SECURE_ERROR_MESSAGES.INVALID_CREDENTIALS)
      }

      return data
    } catch (err: any) {
      const authError = mapErrorToSecureMessage(err)
      throw new Error(authError.message)
    }
  },

  async logout(): Promise<void> {
    try {
      await api.post(AUTH_ENDPOINTS.logout, {
        token: null,
        refreshToken: null,
      })
    } catch (err) {
      // ignorer les erreurs de logout (session déjà expirée, etc.)
      // mais log en développement
      if (process.env.NODE_ENV === 'development') {
        console.warn('Logout error (ignored):', err)
      }
    }
  },

  async getProfile(): Promise<{ data: AuthUserDto }> {
    try {
      const { data } = await api.get<AuthUserDto | { data: AuthUserDto }>(
        AUTH_ENDPOINTS.profile
      )
      const user = (data as any)?.data ?? (data as any)
      
      if (!user || !user.id) {
        throw new Error('Profile data invalid')
      }
      
      return { data: user }
    } catch (err: any) {
      const authError = mapErrorToSecureMessage(err)
      throw new Error(authError.message)
    }
  },

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    try {
      // Validation côté client
      if (!userData.name || !userData.email || !userData.password) {
        throw new Error(SECURE_ERROR_MESSAGES.VALIDATION_ERROR)
      }

      // Sanitisation des données
      const sanitizedData: RegisterRequest = {
        name: userData.name.trim(),
        email: userData.email.trim().toLowerCase(),
        password: userData.password,
        company: userData.company?.trim() || undefined,
        language: userData.language || 'en',
      }

      const { data } = await api.post<AuthResponse>(
        AUTH_ENDPOINTS.register,
        sanitizedData
      )

      // Validation de la réponse
      if (!data.success) {
        throw new Error(data.message || SECURE_ERROR_MESSAGES.VALIDATION_ERROR)
      }

      return data
    } catch (err: any) {
      const authError = mapErrorToSecureMessage(err)
      throw new Error(authError.message)
    }
  },

  async refreshToken(): Promise<void> {
    try {
      await api.post(AUTH_ENDPOINTS.refresh, {
        token: null,
        refreshToken: null,
      })
    } catch (err) {
      // en cas d'échec, l'intercepteur gèrera la déconnexion éventuelle
      if (process.env.NODE_ENV === 'development') {
        console.warn('Refresh token error:', err)
      }
    }
  },
}

export default authService
