'use client'

import { useState, useEffect } from 'react'
import { GlobalSettings, UserProfile, UserGroup } from '@/types/settings'
import { getSafeStorage } from '@/lib/safeStorage'

// Paramètres par défaut
const defaultSettings: GlobalSettings = {
  appearance: {
    theme: 'system',
    language: 'fr',
    timezone: 'Europe/Paris',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
  },
  notifications: {
    email: {
      newPosts: true,
      comments: true,
      mentions: true,
      marketing: false,
      security: true,
    },
    push: {
      newPosts: false,
      comments: true,
      mentions: true,
      reminders: true,
    },
    inApp: {
      newPosts: true,
      comments: true,
      mentions: true,
      system: true,
    },
  },
  privacy: {
    profileVisibility: 'public',
    showEmail: false,
    showPhone: false,
    showLocation: false,
    allowSearchEngineIndexing: true,
    dataProcessingConsent: true,
  },
  security: {
    twoFactorEnabled: false,
    loginNotifications: true,
    sessionTimeout: 60,
    allowedDevices: [],
    apiAccess: false,
  },
}

export const useSettings = () => {
  const [settings, setSettings] = useState<GlobalSettings>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setLoading(true)
      const storage = getSafeStorage()
      const savedSettings = storage.getItem('userSettings')
      if (savedSettings) {
        setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) })
      }
    } catch (error) {
      console.error('Erreur lors du chargement des paramètres:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateSettings = async (newSettings: Partial<GlobalSettings>) => {
    try {
      setSaving(true)
      const updatedSettings = { ...settings, ...newSettings }

      const storage = getSafeStorage()
      storage.setItem('userSettings', JSON.stringify(updatedSettings))
      setSettings(updatedSettings)

      return { success: true }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des paramètres:', error)
      return { success: false, error: 'Erreur lors de la sauvegarde' }
    } finally {
      setSaving(false)
    }
  }

  const resetSettings = async () => {
    try {
      setSaving(true)
      const storage = getSafeStorage()
      storage.removeItem('userSettings')
      setSettings(defaultSettings)
      return { success: true }
    } catch (error) {
      console.error('Erreur lors de la réinitialisation:', error)
      return { success: false, error: 'Erreur lors de la réinitialisation' }
    } finally {
      setSaving(false)
    }
  }

  return {
    settings,
    loading,
    saving,
    updateSettings,
    resetSettings,
  }
}

export const useProfile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const storage = getSafeStorage()
      const savedProfile = storage.getItem('userProfile')
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile))
      } else {
        // Profil par défaut pour la démo
        const defaultProfile: UserProfile = {
          id: '1',
          email: 'user@publimatik.com',
          firstName: 'John',
          lastName: 'Doe',
          username: 'johndoe',
          bio: 'Content creator et marketing digital',
          location: 'Paris, France',
          website: 'https://example.com',
          phone: '+33 1 23 45 67 89',
          company: 'Publimatik',
          jobTitle: 'Content Manager',
          createdAt: '2024-01-15T10:00:00Z',
          lastLoginAt: new Date().toISOString(),
          emailVerified: true,
          twoFactorEnabled: false,
        }
        setProfile(defaultProfile)
      }
    } catch (error) {
      console.error('Erreur lors du chargement du profil:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (newProfile: Partial<UserProfile>) => {
    try {
      setSaving(true)
      const updatedProfile = { ...profile, ...newProfile } as UserProfile

      const storage = getSafeStorage()
      storage.setItem('userProfile', JSON.stringify(updatedProfile))
      setProfile(updatedProfile)

      return { success: true }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du profil:', error)
      return { success: false, error: 'Erreur lors de la sauvegarde' }
    } finally {
      setSaving(false)
    }
  }

  const uploadAvatar = async (file: File) => {
    try {
      setSaving(true)
      // TODO: Implémenter l'upload réel
      const reader = new FileReader()
      return new Promise((resolve, reject) => {
        reader.onload = async e => {
          const avatarUrl = e.target?.result as string
          const result = await updateProfile({ avatar: avatarUrl })
          if (result.success) {
            resolve({ success: true, avatarUrl })
          } else {
            reject(result.error)
          }
        }
        reader.onerror = () => reject('Erreur lors de la lecture du fichier')
        reader.readAsDataURL(file)
      })
    } catch (error) {
      console.error("Erreur lors de l'upload de l'avatar:", error)
      return { success: false, error: "Erreur lors de l'upload" }
    } finally {
      setSaving(false)
    }
  }

  return {
    profile,
    loading,
    saving,
    updateProfile,
    uploadAvatar,
  }
}
