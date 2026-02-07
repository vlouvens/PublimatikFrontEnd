export interface UserProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  username: string
  avatar?: string
  bio?: string
  location?: string
  website?: string
  phone?: string
  company?: string
  jobTitle?: string
  createdAt: string
  lastLoginAt?: string
  emailVerified: boolean
  twoFactorEnabled: boolean
}

export interface NotificationSettings {
  email: {
    newPosts: boolean
    comments: boolean
    mentions: boolean
    marketing: boolean
    security: boolean
  }
  push: {
    newPosts: boolean
    comments: boolean
    mentions: boolean
    reminders: boolean
  }
  inApp: {
    newPosts: boolean
    comments: boolean
    mentions: boolean
    system: boolean
  }
}

export interface AppearanceSettings {
  theme: 'light' | 'dark' | 'system'
  language: string
  timezone: string
  dateFormat: string
  timeFormat: '12h' | '24h'
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'private' | 'contacts'
  showEmail: boolean
  showPhone: boolean
  showLocation: boolean
  allowSearchEngineIndexing: boolean
  dataProcessingConsent: boolean
}

export interface SecuritySettings {
  twoFactorEnabled: boolean
  loginNotifications: boolean
  sessionTimeout: number // en minutes
  allowedDevices: string[]
  apiAccess: boolean
}

export interface GlobalSettings {
  appearance: AppearanceSettings
  notifications: NotificationSettings
  privacy: PrivacySettings
  security: SecuritySettings
}

// Types pour les groupes d'utilisateurs (extensibilité future)
export interface UserGroup {
  id: string
  name: string
  permissions: string[]
  settingsTemplate?: Partial<GlobalSettings>
}

export interface GroupSettings extends GlobalSettings {
  groupId: string
  inheritFromGlobal: boolean
  overrides: Partial<GlobalSettings>
}
