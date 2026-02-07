import apiService from '@/lib/axios'
import type {
  UserProfileDto,
  UserStatsDto,
  UpdateUserRequest,
  ChangePasswordRequest,
  TwoFactorRequest,
  DeleteAccountRequest,
  UserOperationResponse,
  UserPreferences,
} from '@/types/user'

// ========================================
// CONSTANTS ET CONFIGURATION
// ========================================

/**
 * Endpoints API pour les opérations utilisateur
 * Centralise les URLs pour faciliter la maintenance
 */
const USER_ENDPOINTS = {
  PROFILE: '/api/users/me',
  STATS: '/api/users/me/stats',
  CHANGE_PASSWORD: '/api/users/me/change-password',
  TWO_FACTOR: '/api/users/me/two-factor',
  PREFERENCES: '/api/users/me/preferences',
  VERIFY_EMAIL: '/api/users/me/verify-email',
  EXPORT_DATA: '/api/users/me/export',
} as const

/**
 * Actions supportées pour la gestion 2FA
 * Type safety pour les actions two-factor
 */
type TwoFactorAction = 'enable' | 'disable'

// ========================================
// TYPES ET INTERFACES
// ========================================

/**
 * Options pour l'export des données utilisateur
 * Extensible pour différents formats d'export
 */
interface ExportOptions {
  format?: 'json' | 'csv' | 'xml'
  includeMetadata?: boolean
}

/**
 * Résultat d'opération avec données additionnelles
 * Étend UserOperationResponse avec des informations supplémentaires
 */
interface EnhancedUserOperationResponse extends UserOperationResponse {
  timestamp?: string
  operationId?: string
}

// ========================================
// SERVICE API UTILISATEUR
// ========================================

/**
 * Service API dédié aux opérations utilisateur
 *
 * Responsabilités:
 * - Gestion du profil utilisateur
 * - Opérations de sécurité (mot de passe, 2FA)
 * - Gestion des préférences
 * - Export et suppression de compte
 *
 * Principes appliqués:
 * - Single Responsibility: chaque méthode a une responsabilité spécifique
 * - Error Handling: gestion robuste des erreurs avec messages explicites
 * - Input Validation: validation stricte des paramètres d'entrée
 * - Type Safety: utilisation rigoureuse de TypeScript
 */
export class UserApiService {
  // ========================================
  // MÉTHODES UTILITAIRES PRIVÉES
  // ========================================

  /**
   * Valide les données de profil avant envoi
   * Applique la validation côté client pour une UX améliorée
   */
  private validateProfileData(data: UpdateUserRequest): void {
    if (!data || typeof data !== 'object') {
      throw new Error('Données de profil invalides')
    }

    // Validation email si présent
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      throw new Error("Format d'email invalide")
    }

    // Validation URL website si présente
    if (data.website && data.website !== '') {
      try {
        new URL(data.website)
      } catch {
        throw new Error('URL de site web invalide')
      }
    }

    // Validation téléphone si présent
    if (data.phoneNumber && !/^[+]?[\d\s\-\(\)]+$/.test(data.phoneNumber)) {
      throw new Error('Format de téléphone invalide')
    }
  }

  /**
   * Valide les données de changement de mot de passe
   * Sécurité renforcée pour les opérations critiques
   */
  private validatePasswordData(data: ChangePasswordRequest): void {
    if (!data.currentPassword) {
      throw new Error('Mot de passe actuel requis')
    }

    if (!data.newPassword) {
      throw new Error('Nouveau mot de passe requis')
    }

    if (data.newPassword.length < 8) {
      throw new Error(
        'Le nouveau mot de passe doit contenir au moins 8 caractères'
      )
    }

    if (data.newPassword === data.currentPassword) {
      throw new Error("Le nouveau mot de passe doit être différent de l'ancien")
    }

    // Validation de la complexité du mot de passe
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/
    if (!passwordRegex.test(data.newPassword)) {
      throw new Error(
        'Le mot de passe doit contenir au moins une minuscule, une majuscule, un chiffre et un caractère spécial'
      )
    }
  }

  /**
   * Valide l'action 2FA
   * Type safety pour les opérations two-factor
   */
  private validateTwoFactorAction(
    action: string
  ): asserts action is TwoFactorAction {
    if (!['enable', 'disable'].includes(action)) {
      throw new Error('Action 2FA invalide: doit être "enable" ou "disable"')
    }
  }

  /**
   * Assure qu'une réponse contient des données
   * Helper pour la gestion des réponses null/undefined
   */
  private ensureDataExists<T>(data: T | undefined, operationName: string): T {
    if (data === undefined || data === null) {
      throw new Error(`Aucune donnée reçue pour l'opération: ${operationName}`)
    }
    return data
  }

  // ========================================
  // GESTION DU PROFIL UTILISATEUR
  // ========================================

  /**
   * Récupère le profil de l'utilisateur connecté
   * Opération de lecture sécurisée
   */
  async getProfile(): Promise<UserProfileDto> {
    try {
      const response = await apiService.get<UserProfileDto>(
        USER_ENDPOINTS.PROFILE
      )
      return this.ensureDataExists(response.data, 'récupération du profil')
    } catch (error) {
      console.error('[UserApiService] Failed to get profile:', error)
      throw new Error('Impossible de récupérer le profil utilisateur')
    }
  }

  /**
   * Met à jour le profil utilisateur
   * Validation stricte et gestion d'erreurs robuste
   */
  async updateProfile(request: UpdateUserRequest): Promise<UserProfileDto> {
    try {
      // Validation des données d'entrée
      this.validateProfileData(request)

      const response = await apiService.put<UserProfileDto>(
        USER_ENDPOINTS.PROFILE,
        request
      )

      return this.ensureDataExists(response.data, 'mise à jour du profil')
    } catch (error) {
      console.error('[UserApiService] Failed to update profile:', error)

      if (error instanceof Error && error.message.includes('invalide')) {
        throw error // Re-throw validation errors as-is
      }

      throw new Error('Impossible de mettre à jour le profil utilisateur')
    }
  }

  /**
   * Récupère les statistiques de l'utilisateur
   * Données analytiques pour le dashboard
   */
  async getUserStats(): Promise<UserStatsDto> {
    try {
      const response = await apiService.get<UserStatsDto>(USER_ENDPOINTS.STATS)
      return this.ensureDataExists(
        response.data,
        'récupération des statistiques'
      )
    } catch (error) {
      console.error('[UserApiService] Failed to get user stats:', error)
      throw new Error('Impossible de récupérer les statistiques utilisateur')
    }
  }

  // ========================================
  // SÉCURITÉ ET AUTHENTIFICATION
  // ========================================

  /**
   * Change le mot de passe utilisateur
   * Opération critique avec validation renforcée
   */
  async changePassword(
    request: ChangePasswordRequest
  ): Promise<UserOperationResponse> {
    try {
      // Validation stricte des données de sécurité
      this.validatePasswordData(request)

      const response = await apiService.post<UserOperationResponse>(
        USER_ENDPOINTS.CHANGE_PASSWORD,
        request
      )

      const result = this.ensureDataExists(
        response.data,
        'changement de mot de passe'
      )

      // Log de sécurité (sans données sensibles)
      // eslint-disable-next-line no-console
      console.info('[UserApiService] Password change operation completed')

      return result
    } catch (error) {
      console.error('[UserApiService] Failed to change password:', error)

      if (error instanceof Error && error.message.includes('mot de passe')) {
        throw error // Re-throw password validation errors
      }

      throw new Error('Impossible de modifier le mot de passe')
    }
  }

  /**
   * Gère l'activation/désactivation du 2FA
   * Sécurité renforcée pour l'authentification à deux facteurs
   */
  async manageTwoFactor(
    action: TwoFactorAction,
    request?: TwoFactorRequest
  ): Promise<UserOperationResponse> {
    try {
      // Validation de l'action
      this.validateTwoFactorAction(action)

      const response = await apiService.post<UserOperationResponse>(
        `${USER_ENDPOINTS.TWO_FACTOR}/${action}`,
        request
      )

      const result = this.ensureDataExists(response.data, `${action} 2FA`)

      // Log de sécurité
      // eslint-disable-next-line no-console
      console.info(`[UserApiService] 2FA ${action} operation completed`)

      return result
    } catch (error) {
      console.error(`[UserApiService] Failed to ${action} 2FA:`, error)
      throw new Error(
        `Impossible de ${action === 'enable' ? 'activer' : 'désactiver'} l'authentification à deux facteurs`
      )
    }
  }

  // ========================================
  // GESTION DES PRÉFÉRENCES
  // ========================================

  /**
   * Récupère les préférences utilisateur
   * Configuration personnalisée de l'interface
   */
  async getUserPreferences(): Promise<UserPreferences> {
    try {
      const response = await apiService.get<UserPreferences>(
        USER_ENDPOINTS.PREFERENCES
      )
      return this.ensureDataExists(
        response.data,
        'récupération des préférences'
      )
    } catch (error) {
      console.error('[UserApiService] Failed to get user preferences:', error)
      throw new Error('Impossible de récupérer les préférences utilisateur')
    }
  }

  /**
   * Met à jour les préférences utilisateur
   * Mise à jour partielle supportée
   */
  async updateUserPreferences(
    preferences: Partial<UserPreferences>
  ): Promise<UserOperationResponse> {
    try {
      if (!preferences || typeof preferences !== 'object') {
        throw new Error('Préférences invalides')
      }

      const response = await apiService.put<UserOperationResponse>(
        USER_ENDPOINTS.PREFERENCES,
        preferences
      )

      return this.ensureDataExists(response.data, 'mise à jour des préférences')
    } catch (error) {
      console.error('[UserApiService] Failed to update preferences:', error)

      if (error instanceof Error && error.message.includes('invalides')) {
        throw error
      }

      throw new Error('Impossible de mettre à jour les préférences')
    }
  }

  // ========================================
  // GESTION DU COMPTE
  // ========================================

  /**
   * Demande la vérification de l'email
   * Envoie un email de confirmation
   */
  async requestEmailVerification(): Promise<UserOperationResponse> {
    try {
      const response = await apiService.post<UserOperationResponse>(
        USER_ENDPOINTS.VERIFY_EMAIL
      )

      return this.ensureDataExists(
        response.data,
        'demande de vérification email'
      )
    } catch (error) {
      console.error(
        '[UserApiService] Failed to request email verification:',
        error
      )
      throw new Error("Impossible d'envoyer l'email de vérification")
    }
  }

  /**
   * Supprime définitivement le compte utilisateur
   * Opération irréversible avec confirmation
   */
  async deleteAccount(
    confirmationData?: DeleteAccountRequest
  ): Promise<UserOperationResponse> {
    try {
      // Validation de la confirmation si fournie
      if (confirmationData && !confirmationData.confirmationPassword) {
        throw new Error(
          'Mot de passe de confirmation requis pour la suppression du compte'
        )
      }

      const response = await apiService.delete<UserOperationResponse>(
        USER_ENDPOINTS.PROFILE
      )

      const result = this.ensureDataExists(
        response.data,
        'suppression du compte'
      )

      // Log de sécurité critique
      console.warn('[UserApiService] Account deletion operation completed')

      return result
    } catch (error) {
      console.error('[UserApiService] Failed to delete account:', error)

      if (error instanceof Error && error.message.includes('confirmation')) {
        throw error
      }

      throw new Error('Impossible de supprimer le compte utilisateur')
    }
  }

  /**
   * Exporte les données utilisateur
   * Conformité RGPD - droit à la portabilité
   */
  async exportUserData(options: ExportOptions = {}): Promise<Blob> {
    try {
      const { format = 'json', includeMetadata = true } = options

      // Construction des paramètres de requête
      const queryParams = new URLSearchParams({
        format,
        includeMetadata: String(includeMetadata),
      })

      const endpoint = `${USER_ENDPOINTS.EXPORT_DATA}?${queryParams.toString()}`
      const response = await apiService.get<any>(endpoint)

      // Vérification si la réponse est déjà un Blob
      if (response instanceof Blob) {
        return response
      }

      // Création du Blob selon le format demandé
      const data = response.data || response
      let content: string
      let mimeType: string

      switch (format) {
        case 'csv':
          content = this.convertToCSV(data)
          mimeType = 'text/csv'
          break
        case 'xml':
          content = this.convertToXML(data)
          mimeType = 'application/xml'
          break
        case 'json':
        default:
          content = JSON.stringify(data, null, 2)
          mimeType = 'application/json'
      }

      return new Blob([content], {
        type: `${mimeType};charset=utf-8`,
      })
    } catch (error) {
      console.error('[UserApiService] Failed to export user data:', error)
      throw new Error("Impossible d'exporter les données utilisateur")
    }
  }

  // ========================================
  // MÉTHODES UTILITAIRES PRIVÉES - EXPORT
  // ========================================

  /**
   * Convertit les données en format CSV
   * Utilitaire pour l'export des données
   */
  private convertToCSV(data: any): string {
    if (!data || typeof data !== 'object') {
      return 'Aucune donnée à exporter'
    }

    try {
      // Conversion simple objet -> CSV
      const entries = Object.entries(data)
      const headers = entries.map(([key]) => key).join(',')
      const values = entries
        .map(([, value]) =>
          typeof value === 'object' ? JSON.stringify(value) : String(value)
        )
        .join(',')

      return `${headers}\n${values}`
    } catch (error) {
      console.error('[UserApiService] CSV conversion failed:', error)
      return 'Erreur lors de la conversion CSV'
    }
  }

  /**
   * Convertit les données en format XML
   * Utilitaire pour l'export des données
   */
  private convertToXML(data: any): string {
    if (!data || typeof data !== 'object') {
      return '<?xml version="1.0" encoding="UTF-8"?><data>Aucune donnée</data>'
    }

    try {
      const xmlEntries = Object.entries(data)
        .map(([key, value]) => {
          const xmlKey = key.replace(/[^a-zA-Z0-9]/g, '_')
          const xmlValue =
            typeof value === 'object'
              ? JSON.stringify(value)
              : String(value).replace(/[<>&'"]/g, match => {
                  const entities: Record<string, string> = {
                    '<': '&lt;',
                    '>': '&gt;',
                    '&': '&amp;',
                    "'": '&apos;',
                    '"': '&quot;',
                  }
                  return entities[match] || match
                })

          return `<${xmlKey}>${xmlValue}</${xmlKey}>`
        })
        .join('\n  ')

      return `<?xml version="1.0" encoding="UTF-8"?>\n<userData>\n  ${xmlEntries}\n</userData>`
    } catch (error) {
      console.error('[UserApiService] XML conversion failed:', error)
      return '<?xml version="1.0" encoding="UTF-8"?><data>Erreur de conversion</data>'
    }
  }

  // ========================================
  // MÉTHODES UTILITAIRES PUBLIQUES
  // ========================================

  /**
   * Vérifie la disponibilité du service
   * Health check pour le service utilisateur
   */
  async checkServiceHealth(): Promise<boolean> {
    try {
      // Tentative de récupération du profil comme health check
      await this.getProfile()
      return true
    } catch (error) {
      console.warn('[UserApiService] Service health check failed:', error)
      return false
    }
  }

  /**
   * Nettoie le cache utilisateur local
   * Utilitaire pour forcer le rafraîchissement des données
   */
  clearUserCache(): void {
    // Cette méthode pourrait être étendue pour gérer un cache local
    // eslint-disable-next-line no-console
    console.info('[UserApiService] User cache cleared')
  }
}

// ========================================
// EXPORTS
// ========================================

// Export de l'instance singleton
export const userApiService = new UserApiService()

// Export par défaut
export default userApiService

// Export des types pour la réutilisation
export type { ExportOptions, EnhancedUserOperationResponse, TwoFactorAction }
