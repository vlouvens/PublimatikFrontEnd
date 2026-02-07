import { useState, useEffect, useCallback } from 'react'
import { useLocale } from './useLocale'

// Types pour l'internationalisation
export type Locale = 'en' | 'fr'
export type TranslationKey = string
export type TranslationValue = string
export type Translations = Record<TranslationKey, TranslationValue>

// Interface pour les textes dynamiques depuis l'API
export interface DynamicText {
  id: string
  key: string
  fr: string
  en: string
  category: string
  isActive: boolean
  updatedAt: string
}

// Interface pour les textes statiques
export interface StaticTranslations {
  [key: string]: {
    fr: string
    en: string
  }
}

// Interface pour les préférences utilisateur
export interface UserPreferences {
  language: Locale
  timezone?: string
  theme?: string
}

// Textes statiques du système (bilingue)
export const staticTranslations: StaticTranslations = {
  // Navigation
  'nav.dashboard': { fr: 'Tableau de bord', en: 'Dashboard' },
  'nav.posts': { fr: 'Publications', en: 'Posts' },
  'nav.analytics': { fr: 'Analyses', en: 'Analytics' },
  'nav.calendar': { fr: 'Calendrier', en: 'Calendar' },
  'nav.profile': { fr: 'Profil', en: 'Profile' },
  'nav.settings': { fr: 'Paramètres', en: 'Settings' },
  'nav.ideas': { fr: 'Idées', en: 'Ideas' },
  'nav.subscription': { fr: 'Abonnement', en: 'Subscription' },
  'nav.templates': { fr: 'Modèles', en: 'Templates' },
  'nav.media': { fr: 'Médias', en: 'Media' },
  'nav.ai': { fr: 'IA', en: 'AI' },
  'nav.users': { fr: 'Utilisateurs', en: 'Users' },

  // Actions communes
  'common.save': { fr: 'Enregistrer', en: 'Save' },
  'common.cancel': { fr: 'Annuler', en: 'Cancel' },
  'common.delete': { fr: 'Supprimer', en: 'Delete' },
  'common.edit': { fr: 'Modifier', en: 'Edit' },
  'common.create': { fr: 'Créer', en: 'Create' },
  'common.loading': { fr: 'Chargement...', en: 'Loading...' },
  'common.search': { fr: 'Rechercher', en: 'Search' },
  'common.filter': { fr: 'Filtrer', en: 'Filter' },
  'common.export': { fr: 'Exporter', en: 'Export' },
  'common.import': { fr: 'Importer', en: 'Import' },
  'common.close': { fr: 'Fermer', en: 'Close' },
  'common.next': { fr: 'Suivant', en: 'Next' },
  'common.previous': { fr: 'Précédent', en: 'Previous' },
  'common.yes': { fr: 'Oui', en: 'Yes' },
  'common.no': { fr: 'Non', en: 'No' },
  'common.ok': { fr: 'OK', en: 'OK' },
  'common.apply': { fr: 'Appliquer', en: 'Apply' },
  'common.reset': { fr: 'Réinitialiser', en: 'Reset' },
  'common.refresh': { fr: 'Actualiser', en: 'Refresh' },
  'common.view': { fr: 'Voir', en: 'View' },
  'common.download': { fr: 'Télécharger', en: 'Download' },
  'common.upload': { fr: 'Téléverser', en: 'Upload' },

  // États et statuts
  'status.active': { fr: 'Actif', en: 'Active' },
  'status.inactive': { fr: 'Inactif', en: 'Inactive' },
  'status.pending': { fr: 'En attente', en: 'Pending' },
  'status.published': { fr: 'Publié', en: 'Published' },
  'status.draft': { fr: 'Brouillon', en: 'Draft' },
  'status.scheduled': { fr: 'Programmé', en: 'Scheduled' },
  'status.failed': { fr: 'Échec', en: 'Failed' },
  'status.completed': { fr: 'Terminé', en: 'Completed' },
  'status.online': { fr: 'En ligne', en: 'Online' },
  'status.offline': { fr: 'Hors ligne', en: 'Offline' },

  // Dashboard
  'dashboard.title': { fr: 'Tableau de bord', en: 'Dashboard' },
  'dashboard.welcome': {
    fr: 'Bienvenue sur Publimatik',
    en: 'Welcome to Publimatik',
  },
  'dashboard.overview': { fr: "Vue d'ensemble", en: 'Overview' },
  'dashboard.stats': { fr: 'Statistiques', en: 'Statistics' },
  'dashboard.recent_posts': { fr: 'Publications récentes', en: 'Recent Posts' },
  'dashboard.quick_actions': { fr: 'Actions rapides', en: 'Quick Actions' },
  'dashboard.performance': { fr: 'Performance', en: 'Performance' },
  'dashboard.insights': { fr: 'Informations', en: 'Insights' },

  // Profil
  'profile.title': { fr: 'Mon Profil', en: 'My Profile' },
  'profile.personal_info': {
    fr: 'Informations personnelles',
    en: 'Personal Information',
  },
  'profile.security': { fr: 'Sécurité', en: 'Security' },
  'profile.activity': { fr: 'Activité', en: 'Activity' },
  'profile.avatar': { fr: 'Avatar', en: 'Avatar' },
  'profile.first_name': { fr: 'Prénom', en: 'First Name' },
  'profile.last_name': { fr: 'Nom', en: 'Last Name' },
  'profile.email': { fr: 'Email', en: 'Email' },
  'profile.phone': { fr: 'Téléphone', en: 'Phone' },
  'profile.location': { fr: 'Localisation', en: 'Location' },
  'profile.website': { fr: 'Site web', en: 'Website' },
  'profile.bio': { fr: 'Biographie', en: 'Biography' },
  'profile.description': { fr: 'Description', en: 'Description' },

  // Paramètres
  'settings.title': { fr: 'Paramètres', en: 'Settings' },
  'settings.general': { fr: 'Général', en: 'General' },
  'settings.notifications': { fr: 'Notifications', en: 'Notifications' },
  'settings.account': { fr: 'Compte', en: 'Account' },
  'settings.integrations': { fr: 'Intégrations', en: 'Integrations' },
  'settings.features': { fr: 'Fonctionnalités', en: 'Features' },
  'settings.security': { fr: 'Sécurité', en: 'Security' },
  'settings.appearance': { fr: 'Apparence', en: 'Appearance' },
  'settings.admin': { fr: 'Administration', en: 'Administration' },
  'settings.system': { fr: 'Système', en: 'System' },
  'settings.monitoring': { fr: 'Monitoring', en: 'Monitoring' },
  'settings.advanced_security': {
    fr: 'Sécurité Avancée',
    en: 'Advanced Security',
  },
  'settings.rbac': { fr: 'Rôles & Permissions', en: 'Roles & Permissions' },
  'settings.subscription_plans': {
    fr: "Plans d'abonnement",
    en: 'Subscription Plans',
  },

  // RBAC
  'rbac.roles': { fr: 'Rôles', en: 'Roles' },
  'rbac.permissions': { fr: 'Permissions', en: 'Permissions' },
  'rbac.groups': { fr: 'Groupes', en: 'Groups' },
  'rbac.users': { fr: 'Utilisateurs', en: 'Users' },
  'rbac.create_role': { fr: 'Créer un rôle', en: 'Create Role' },
  'rbac.create_group': { fr: 'Créer un groupe', en: 'Create Group' },
  'rbac.permission_matrix': {
    fr: 'Matrice des permissions',
    en: 'Permission Matrix',
  },

  // Plans d'abonnement
  'plans.title': { fr: "Plans d'abonnement", en: 'Subscription Plans' },
  'plans.free': { fr: 'Gratuit', en: 'Free' },
  'plans.pro': { fr: 'Pro', en: 'Pro' },
  'plans.business': { fr: 'Business', en: 'Business' },
  'plans.enterprise': { fr: 'Enterprise', en: 'Enterprise' },
  'plans.monthly': { fr: 'par mois', en: 'per month' },
  'plans.yearly': { fr: 'par an', en: 'per year' },
  'plans.features': { fr: 'Fonctionnalités', en: 'Features' },
  'plans.limits': { fr: 'Limites', en: 'Limits' },

  // Messages
  'messages.success': { fr: 'Opération réussie', en: 'Operation successful' },
  'messages.error': {
    fr: "Une erreur s'est produite",
    en: 'An error occurred',
  },
  'messages.save_success': {
    fr: 'Enregistré avec succès',
    en: 'Saved successfully',
  },
  'messages.delete_success': {
    fr: 'Supprimé avec succès',
    en: 'Deleted successfully',
  },
  'messages.update_success': {
    fr: 'Mis à jour avec succès',
    en: 'Updated successfully',
  },
  'messages.create_success': {
    fr: 'Créé avec succès',
    en: 'Created successfully',
  },
  'messages.validation_error': {
    fr: 'Erreur de validation',
    en: 'Validation error',
  },
  'messages.network_error': { fr: 'Erreur de réseau', en: 'Network error' },
  'messages.permission_denied': {
    fr: 'Permission refusée',
    en: 'Permission denied',
  },
  'messages.not_found': { fr: 'Non trouvé', en: 'Not found' },
  'messages.confirm_delete': {
    fr: 'Êtes-vous sûr de vouloir supprimer cet élément ?',
    en: 'Are you sure you want to delete this item?',
  },

  // Formulaires
  'forms.required': { fr: 'Ce champ est requis', en: 'This field is required' },
  'forms.invalid_email': { fr: 'Email invalide', en: 'Invalid email' },
  'forms.password_too_short': {
    fr: 'Mot de passe trop court',
    en: 'Password too short',
  },
  'forms.passwords_dont_match': {
    fr: 'Les mots de passe ne correspondent pas',
    en: "Passwords don't match",
  },
  'forms.select_option': {
    fr: 'Sélectionner une option',
    en: 'Select an option',
  },
  'forms.choose_file': { fr: 'Choisir un fichier', en: 'Choose file' },
}

// Hook principal pour l'internationalisation
export const useInternationalization = () => {
  const { locale, setLocale: setLocaleFromHook, t: localeT, userLanguage, isInitialized } = useLocale()
  const [dynamicTexts, setDynamicTexts] = useState<DynamicText[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Charger les textes dynamiques depuis l'API
  const loadDynamicTexts = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      // Simuler un appel API - remplacer par votre API réelle
      const response = await fetch('/api/translations')
      if (!response.ok) {
        throw new Error('Failed to load translations')
      }

      const data = await response.json()
      setDynamicTexts(data.translations || [])
    } catch (err) {
      console.error('Failed to load dynamic texts:', err)
      setError('Failed to load translations')
      // En cas d'erreur, on utilise des données de fallback
      setDynamicTexts([])
    } finally {
      setLoading(false)
    }
  }, [])

  // Fonction pour obtenir un texte traduit
  const t = useCallback(
    (key: string, fallback?: string): string => {
      // 1. Chercher d'abord dans les textes dynamiques
      const dynamicText = dynamicTexts.find(text => text.key === key)
      if (dynamicText) {
        return dynamicText[locale] || dynamicText.en || fallback || key
      }

      // 2. Chercher dans les textes statiques
      const staticText = staticTranslations[key]
      if (staticText) {
        return staticText[locale] || staticText.en || fallback || key
      }

      // 3. Utiliser la traduction du useLocale
      return localeT(key, fallback)
    },
    [locale, dynamicTexts, localeT]
  )

  // Fonction pour obtenir un texte avec interpolation
  const tf = useCallback(
    (
      key: string,
      params: Record<string, string | number> = {},
      fallback?: string
    ): string => {
      let text = t(key, fallback)

      // Remplacer les paramètres dans le texte
      Object.entries(params).forEach(([param, value]) => {
        text = text.replace(new RegExp(`{${param}}`, 'g'), String(value))
      })

      return text
    },
    [t]
  )

  // Fonction pour obtenir tous les textes d'une catégorie
  const getTextsForCategory = useCallback(
    (category: string): DynamicText[] => {
      return dynamicTexts.filter(
        text => text.category === category && text.isActive
      )
    },
    [dynamicTexts]
  )

  // Fonction pour mettre à jour un texte dynamique
  const updateDynamicText = useCallback(
    async (textId: string, updates: Partial<DynamicText>) => {
      try {
        const response = await fetch(`/api/translations/${textId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updates),
        })

        if (!response.ok) {
          throw new Error('Failed to update translation')
        }

        const updatedText = await response.json()

        // Mettre à jour le state local
        setDynamicTexts(prev =>
          prev.map(text =>
            text.id === textId ? { ...text, ...updatedText } : text
          )
        )

        return updatedText
      } catch (err) {
        console.error('Failed to update dynamic text:', err)
        throw err
      }
    },
    []
  )

  // Charger les textes dynamiques au montage (optionnel)
  useEffect(() => {
    if (isInitialized) {
      loadDynamicTexts()
    }
  }, [loadDynamicTexts, isInitialized])

  return {
    locale,
    setLocale: setLocaleFromHook,
    t,
    tf,
    dynamicTexts,
    loading: loading || !isInitialized,
    error,
    loadDynamicTexts,
    getTextsForCategory,
    updateDynamicText,
    staticTranslations,
    userLanguage,
  }
}

// Hook simplifié pour les composants qui n'ont besoin que de la traduction
export const useTranslation = () => {
  const { t, tf, locale } = useInternationalization()
  return { t, tf, locale }
}
