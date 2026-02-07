import { apiService } from '@/lib/api'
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

export class UserApiService {
  // Profil utilisateur
  async getProfile(): Promise<UserProfileDto> {
    const response = await apiService.get<UserProfileDto>('/api/users/me')
    return response.data!
  }

  async updateProfile(request: UpdateUserRequest): Promise<UserProfileDto> {
    const response = await apiService.put<UserProfileDto>(
      '/api/users/me',
      request
    )
    return response.data!
  }

  async getUserStats(): Promise<UserStatsDto> {
    const response = await apiService.get<UserStatsDto>('/api/users/me/stats')
    return response.data!
  }

  // Sécurité et mot de passe
  async changePassword(
    request: ChangePasswordRequest
  ): Promise<UserOperationResponse> {
    const response = await apiService.post<UserOperationResponse>(
      '/api/users/me/change-password',
      request
    )
    return response.data!
  }

  async manageTwoFactor(
    action: 'enable' | 'disable',
    request?: TwoFactorRequest
  ): Promise<UserOperationResponse> {
    const response = await apiService.post<UserOperationResponse>(
      `/api/users/me/two-factor/${action}`,
      request
    )
    return response.data!
  }

  // Préférences utilisateur
  async getUserPreferences(): Promise<UserPreferences> {
    const response = await apiService.get<UserPreferences>(
      '/api/users/me/preferences'
    )
    return response.data!
  }

  async updateUserPreferences(
    preferences: Partial<UserPreferences>
  ): Promise<UserOperationResponse> {
    const response = await apiService.put<UserOperationResponse>(
      '/api/users/me/preferences',
      preferences
    )
    return response.data!
  }

  // Gestion du compte
  async requestEmailVerification(): Promise<UserOperationResponse> {
    const response = await apiService.post<UserOperationResponse>(
      '/api/users/me/verify-email'
    )
    return response.data!
  }

  async deleteAccount(): Promise<UserOperationResponse> {
    const response =
      await apiService.delete<UserOperationResponse>('/api/users/me')
    return response.data!
  }

  async exportUserData(): Promise<Blob> {
    const response = await apiService.get<any>('/api/users/me/export')

    // Si c'est déjà un Blob, le retourner directement
    if (response instanceof Blob) {
      return response
    }

    // Sinon, créer un Blob à partir des données JSON
    const jsonData = JSON.stringify(response.data || response, null, 2)
    return new Blob([jsonData], { type: 'application/json' })
  }
}

export const userApiService = new UserApiService()
