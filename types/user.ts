// Types pour l'API des utilisateurs
export interface UserProfileDto {
  id: string
  firstName: string
  lastName: string
  email: string
  phoneNumber?: string
  bio?: string
  location?: string
  website?: string
  avatarUrl?: string
  isEmailVerified: boolean
  is2FAEnabled: boolean
  memberSince: string
  lastLoginAt: string
}

export interface UserStatsDto {
  totalPosts: number
  publishedPosts: number
  draftPosts: number
  lastLoginAt: string
  memberSince: string
  totalConnections: number
  activityByMonth: Record<string, number>
}

export interface UpdateUserRequest {
  firstName?: string
  lastName?: string
  email?: string
  phoneNumber?: string
  bio?: string
  location?: string
  website?: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export interface TwoFactorRequest {
  code?: string
  method?: string
}

export interface DeleteAccountRequest {
  confirmationPassword: string
  reason?: string
}

export interface UserOperationResponse {
  success: boolean
  message: string
  errors?: string[]
}

export interface UserPreferences {
  language: string
  timezone: string
  notifications: {
    email: boolean
    push: boolean
    sms: boolean
  }
  theme: string
}

export interface ActivityLog {
  id: string
  action: string
  timestamp: string
  location: string
  ipAddress: string
  userAgent: string
}
