/**
 * Configuration centralisée pour l'API Backend sur le port 5080
 * Solution expert pour éliminer définitivement les problèmes de port
 */

export const API_CONFIG = {
  // Configuration fixe du backend
  BACKEND: {
    HOST: process.env.BACKEND_API_HOST || 'localhost',
    PORT: process.env.BACKEND_API_PORT || '5080',
    PROTOCOL: process.env.BACKEND_API_PROTOCOL || 'http',
  },
  // URLs construites automatiquement
  get BACKEND_BASE_URL() {
    return `${this.BACKEND.PROTOCOL}://${this.BACKEND.HOST}:${this.BACKEND.PORT}`
  },

  // Mode d'authentification
  AUTH_MODE: (process.env.NEXT_PUBLIC_AUTH_MODE ||
    process.env.AUTH_MODE ||
    'backend') as 'backend' | 'fallback',

  // URLs d'API selon le mode
  get API_BASE_URL() {
    if (this.AUTH_MODE === 'backend') {
      return this.BACKEND_BASE_URL
    }
    return '' // Mode fallback = API locale Next.js
  },
  // Timeout
  TIMEOUT: Number(process.env.API_TIMEOUT || '30000'),

  // Endpoints d'authentification
  ENDPOINTS: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh-token',
    PROFILE: '/api/auth/profile',
  },

  // Validation de la configuration
  validate() {
    const issues: string[] = []

    if (!this.BACKEND.HOST) {
      issues.push('BACKEND_API_HOST manquant')
    }

    if (!this.BACKEND.PORT) {
      issues.push('BACKEND_API_PORT manquant')
    }

    if (!['http', 'https'].includes(this.BACKEND.PROTOCOL)) {
      issues.push('BACKEND_API_PROTOCOL invalide (doit être http ou https)')
    }

    if (!['backend', 'fallback'].includes(this.AUTH_MODE)) {
      issues.push('AUTH_MODE invalide (doit être backend ou fallback)')
    }
    if (issues.length > 0) {
      console.error('❌ Erreurs de configuration API:', issues)
      return false
    }
    console.log('✅ Configuration API validée:', {
      mode: this.AUTH_MODE,
      baseUrl: this.API_BASE_URL,
      backend: this.BACKEND_BASE_URL,
    })

    return true
  },
}

// Auto-validation au chargement
if (typeof window === 'undefined') {
  // Côté serveur
  API_CONFIG.validate()
}

export default API_CONFIG
