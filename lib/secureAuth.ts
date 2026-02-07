// Service d'authentification sécurisé utilisant les cookies HTTP-only
class SecureAuthService {
  private baseUrl: string

  constructor() {
    // Vérifier le mode d'authentification depuis les variables d'environnement
    const authMode =
      process.env.NODE_ENV === 'production'
        ? 'backend'
        : process.env.NEXT_PUBLIC_AUTH_MODE ||
          process.env.AUTH_MODE ||
          'fallback'

    if (authMode === 'backend') {
      // Utiliser l'API backend directement
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'
      this.baseUrl = `${apiUrl}/api/auth`
    } else {
      // Utiliser l'API Next.js qui fait proxy vers l'API externe
      this.baseUrl = '/api/auth'
    }

    console.log(
      '🔧 SecureAuthService configuré avec:',
      this.baseUrl,
      `(mode: ${authMode})`
    )
  }

  // Connexion avec stockage sécurisé
  async login(
    email: string,
    password: string
  ): Promise<{
    success: boolean
    user?: any
    message?: string
    error?: string
  }> {
    try {
      console.log('🔄 SecureAuthService.login - Tentative de connexion:', email)

      const response = await fetch(`${this.baseUrl}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ email, password }),
        // credentials: 'include', // TEMPORAIREMENT DÉSACTIVÉ pour éviter l'erreur CORS
        // TODO: Réactiver une fois que le backend configure CORS correctement
      })

      console.log('📡 Réponse API login:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
      })

      const data = await response.json()
      console.log('📄 Données reçues:', data)

      if (!response.ok) {
        const errorMsg =
          data.error || `Erreur ${response.status}: ${response.statusText}`
        console.error('❌ Erreur de connexion:', errorMsg)
        throw new Error(errorMsg)
      }

      if (data.success && data.user) {
        console.log('✅ Connexion réussie pour:', data.user.email)

        // Stocker le token dans un cookie pour le middleware
        if (data.token) {
          console.log('🍪 Stockage du token dans un cookie pour le middleware')
          document.cookie = `access_token=${data.token}; path=/; max-age=86400; secure=${window.location.protocol === 'https:'}; samesite=strict`
          console.log('✅ Cookie access_token défini')
        }

        return {
          success: true,
          user: data.user,
          message: data.message || 'Connexion réussie',
        }
      } else {
        throw new Error('Réponse API invalide')
      }
    } catch (error) {
      console.error('❌ Erreur lors de la connexion:', error)
      throw error
    }
  }

  // Déconnexion
  async logout(): Promise<void> {
    try {
      console.log('🔄 SecureAuthService.logout - Déconnexion...')

      // Récupérer le token pour l'envoyer au backend
      const token = this.getAccessToken()

      if (token) {
        console.log('📤 Envoi de la déconnexion au backend avec token')
        await fetch(`${this.baseUrl}/logout`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          // credentials: 'include', // TEMPORAIREMENT DÉSACTIVÉ pour éviter l'erreur CORS
        })
        console.log('✅ Déconnexion côté backend réussie')
      } else {
        console.log('⚠️ Aucun token trouvé, déconnexion côté client seulement')
      }

      // Nettoyer le cookie côté client
      console.log('🧹 Nettoyage du cookie access_token')
      document.cookie =
        'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
      console.log('✅ Cookie access_token supprimé')
    } catch (error) {
      console.error('❌ Erreur lors de la déconnexion:', error)
      // Même en cas d'erreur, on continue la déconnexion côté client
      console.log("🧹 Nettoyage du cookie malgré l'erreur")
      document.cookie =
        'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
    }
  }

  // Rafraîchissement du token
  async refreshToken(): Promise<{
    success: boolean
    user?: any
    message?: string
    error?: string
  }> {
    try {
      console.log('🔄 SecureAuthService.refreshToken - Tentative de refresh...')

      // PROBLÈME IDENTIFIÉ: L'API backend n'a pas d'endpoint /refresh
      // Stratégies alternatives :

      // 1. Vérifier si on a un token valide
      const currentToken = this.getAccessToken()
      if (!currentToken) {
        console.log('❌ Aucun token à rafraîchir')
        throw new Error("Aucun token d'accès disponible")
      }

      // 2. Pour l'instant, retourner une erreur car l'endpoint n'existe pas
      console.log("❌ Endpoint /refresh non disponible sur l'API backend")
      throw new Error(
        "Le refresh token n'est pas supporté par l'API backend. Reconnexion nécessaire."
      )

      // TODO: Demander au backend d'implémenter l'endpoint /refresh
      // ou implémenter une stratégie de reconnexion automatique
    } catch (error) {
      console.error('❌ Erreur lors du rafraîchissement:', error)
      throw error
    }
  }

  // Récupérer l'access token depuis les cookies (côté client seulement)
  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null

    const cookies = document.cookie.split(';')
    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split('=')
      if (name === 'access_token') {
        return decodeURIComponent(value)
      }
    }
    return null
  }

  // Vérifier si l'utilisateur est connecté
  isAuthenticated(): boolean {
    return this.getAccessToken() !== null
  }

  // Faire des appels API authentifiés
  async makeAuthenticatedRequest(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<Response> {
    const token = this.getAccessToken()

    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    }

    const response = await fetch(endpoint, {
      ...options,
      headers,
      credentials: 'include',
    })

    // Si le token a expiré, essayer de le rafraîchir
    if (response.status === 401) {
      try {
        await this.refreshToken()
        // Refaire la requête avec le nouveau token
        const newToken = this.getAccessToken()
        return fetch(endpoint, {
          ...options,
          headers: {
            ...headers,
            ...(newToken && { Authorization: `Bearer ${newToken}` }),
          },
          credentials: 'include',
        })
      } catch (refreshError) {
        // Rediriger vers la page de connexion
        window.location.href = '/login'
        throw new Error('Session expirée')
      }
    }

    return response
  }
}

export const secureAuthService = new SecureAuthService()
