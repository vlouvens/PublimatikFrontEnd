'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Settings,
  Palette,
  Bell,
  Shield,
  Database,
  Zap,
  Save,
  Eye,
  EyeOff,
  User,
  Monitor,
  Lock,
  Activity,
  Users,
  UserPlus,
  Trash2,
  Edit,
  Plus,
  X,
  Check,
  CreditCard,
  Crown,
  Star,
  Infinity,
} from 'lucide-react'
import { ProfileSettingsNavigation } from '@/components/dashboard/page-navigation'
import { TranslationManagement } from '@/components/admin/translation-management'
import { SubscriptionManagement } from '@/components/dashboard/subscription-management'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'

function SettingsContent() {
  const { t } = useGlobalLocale()
  const searchParams = useSearchParams()
  const [activeSection, setActiveSection] = useState('general')
  const [saving, setSaving] = useState(false)
  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({})

  // Vérifier les paramètres URL pour définir la section active
  useEffect(() => {
    const section = searchParams.get('section')
    if (section) {
      setActiveSection(section)
    }
  }, [searchParams])
  // État des paramètres généraux
  const [generalSettings, setGeneralSettings] = useState({
    language: 'fr',
    theme: 'system',
    notifications: true,
    autoSave: true,
  })

  // État des paramètres de notification
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    marketingEmails: false,
    weeklyDigest: true,
  })

  // États pour monitoring et sécurité avancée
  const [monitoringSettings, setMonitoringSettings] = useState({
    uptimeMonitoring: true,
    performanceMetrics: true,
    errorTracking: true,
    userActivityTracking: false,
    resourceUsageMonitoring: true,
    alertsEnabled: true,
    emailAlerts: true,
    alertThresholds: {
      cpuUsage: '80',
      memoryUsage: '85',
      diskUsage: '90',
      responseTime: '5000',
      errorRate: '5',
    },
  })

  const [advancedSecuritySettings, setAdvancedSecuritySettings] = useState({
    passwordPolicy: {
      requireUppercase: true,
      requireNumbers: true,
      requireSymbols: true,
      minLength: '8',
      passwordHistory: '5',
      expirationDays: '90',
    },
    twoFactorRequired: false,
    accessControl: {
      ipRestriction: false,
      geoblocking: false,
      deviceFingerprinting: true,
    },
    sessionManagement: {
      maxSessions: '3',
      inactivityTimeout: '30',
      rememberMeMaxDays: '30',
    },
  })

  // État des intégrations
  const [integrations, setIntegrations] = useState({
    stripe: {
      enabled: false,
      apiKey: '',
      webhookSecret: '',
    },
    openai: {
      enabled: false,
      apiKey: '',
      organization: '',
    },
    facebook: {
      enabled: false,
      appId: '',
      appSecret: '',
      accessToken: '',
    },
    instagram: {
      enabled: false,
      clientId: '',
      clientSecret: '',
      accessToken: '',
    },
    googleBusiness: {
      enabled: false,
      clientId: '',
      clientSecret: '',
      refreshToken: '',
    },
    linkedin: {
      enabled: false,
      clientId: '',
      clientSecret: '',
      accessToken: '',
    },
    twitter: {
      enabled: false,
      apiKey: '',
      apiSecret: '',
      bearerToken: '',
    },
    tiktok: {
      enabled: false,
      clientKey: '',
      clientSecret: '',
      accessToken: '',
    },
  })

  // État des fonctionnalités
  const [features, setFeatures] = useState({
    aiSuggestions: true,
    autoPublish: true,
    analytics: true,
    scheduling: true,
    templates: true,
    collaboration: false,
    advancedEditor: true,
    apiAccess: false,
  })

  // État des paramètres de compte
  const [accountSettings, setAccountSettings] = useState({
    subscription: 'premium' as 'gratuit' | 'premium' | 'pro',
    autoRenewal: true,
    billingEmail: 'jimmy@publimatik.com',
    paymentMethod: 'Carte Visa ****1234',
  })

  // État des paramètres d'administration
  const [adminSettings, setAdminSettings] = useState({
    userRegistration: true,
    emailVerification: true,
    moderationMode: false,
    maintenanceMode: false,
    backupEnabled: true,
    logLevel: 'info',
    maxFileSize: '10',
    sessionTimeout: '60',
    apiRateLimit: '1000',
    autoBackupInterval: '24',
    maxConcurrentUsers: '500',
    emailQuotaPerHour: '100',
    storageQuotaGB: '100',
    auditLogRetention: '90',
    ipWhitelisting: false,
    bruteForceProtection: true,
    contentFiltering: true,
    automaticUpdates: false,
    errorReporting: true,
    performanceMonitoring: true,
  })

  // État des paramètres système
  const [systemSettings, setSystemSettings] = useState({
    cacheEnabled: true,
    compressionEnabled: true,
    cdnEnabled: false,
    sslForced: true,
    debugMode: false,
    databaseOptimization: true,
    imageOptimization: true,
    lazyLoading: true,
    minification: true,
    gzipCompression: true,
    brotliCompression: false,
    httpToHttpsRedirect: true,
    securityHeaders: true,
    rateLimiting: true,
    ddosProtection: false,
  })

  // États pour la gestion RBAC
  const [roles, setRoles] = useState([
    {
      id: 'admin',
      name: 'Administrateur',
      description: 'Accès complet à toutes les fonctionnalités',
      color: 'red',
      userCount: 2,
      permissions: {
        dashboard: { view: true, create: true, edit: true, delete: true },
        posts: { view: true, create: true, edit: true, delete: true },
        analytics: { view: true, create: true, edit: true, delete: true },
        users: { view: true, create: true, edit: true, delete: true },
        settings: { view: true, create: true, edit: true, delete: true },
        integrations: { view: true, create: true, edit: true, delete: true },
        media: { view: true, create: true, edit: true, delete: true },
        templates: { view: true, create: true, edit: true, delete: true },
        calendar: { view: true, create: true, edit: true, delete: true },
        ai: { view: true, create: true, edit: true, delete: true },
      },
    },
    {
      id: 'editor',
      name: 'Éditeur',
      description: 'Création et modification de contenu',
      color: 'blue',
      userCount: 5,
      permissions: {
        dashboard: { view: true, create: false, edit: false, delete: false },
        posts: { view: true, create: true, edit: true, delete: false },
        analytics: { view: true, create: false, edit: false, delete: false },
        users: { view: false, create: false, edit: false, delete: false },
        settings: { view: false, create: false, edit: false, delete: false },
        integrations: {
          view: false,
          create: false,
          edit: false,
          delete: false,
        },
        media: { view: true, create: true, edit: true, delete: false },
        templates: { view: true, create: true, edit: true, delete: false },
        calendar: { view: true, create: true, edit: true, delete: false },
        ai: { view: true, create: true, edit: false, delete: false },
      },
    },
    {
      id: 'viewer',
      name: 'Lecteur',
      description: 'Consultation uniquement',
      color: 'green',
      userCount: 12,
      permissions: {
        dashboard: { view: true, create: false, edit: false, delete: false },
        posts: { view: true, create: false, edit: false, delete: false },
        analytics: { view: true, create: false, edit: false, delete: false },
        users: { view: false, create: false, edit: false, delete: false },
        settings: { view: false, create: false, edit: false, delete: false },
        integrations: {
          view: false,
          create: false,
          edit: false,
          delete: false,
        },
        media: { view: true, create: false, edit: false, delete: false },
        templates: { view: true, create: false, edit: false, delete: false },
        calendar: { view: true, create: false, edit: false, delete: false },
        ai: { view: false, create: false, edit: false, delete: false },
      },
    },
  ])

  const [groups, setGroups] = useState([
    {
      id: 'marketing',
      name: 'Équipe Marketing',
      description: 'Responsable des campagnes et du contenu marketing',
      roleId: 'editor',
      userCount: 8,
      features: ['posts', 'analytics', 'media', 'templates', 'ai'],
    },
    {
      id: 'content',
      name: 'Créateurs de contenu',
      description: 'Équipe de création de contenu',
      roleId: 'editor',
      userCount: 5,
      features: ['posts', 'media', 'templates', 'calendar'],
    },
    {
      id: 'management',
      name: 'Direction',
      description: 'Équipe de direction et management',
      roleId: 'viewer',
      userCount: 3,
      features: ['dashboard', 'analytics'],
    },
  ])

  // États pour la gestion des plans d'abonnement
  const [subscriptionPlans, setSubscriptionPlans] = useState([
    {
      id: 'gratuit',
      name: 'Gratuit',
      description: 'Plan de base pour démarrer',
      price: '0€/mois',
      color: 'gray',
      userCount: 150,
      features: ['dashboard', 'posts'],
      limits: {
        posts: 5,
        storage: 100, // MB
        analytics: false,
        users: 1,
        integrations: 1,
        ai: false,
        templates: 3,
        support: 'community',
      },
    },
    {
      id: 'pro',
      name: 'Pro',
      description: 'Pour les professionnels',
      price: '29€/mois',
      color: 'blue',
      userCount: 85,
      features: [
        'dashboard',
        'posts',
        'analytics',
        'media',
        'templates',
        'calendar',
      ],
      limits: {
        posts: 50,
        storage: 2000, // MB
        analytics: true,
        users: 5,
        integrations: 5,
        ai: true,
        templates: 20,
        support: 'email',
      },
    },
    {
      id: 'business',
      name: 'Business',
      description: 'Pour les équipes et entreprises',
      price: '99€/mois',
      color: 'purple',
      userCount: 45,
      features: [
        'dashboard',
        'posts',
        'analytics',
        'users',
        'media',
        'templates',
        'calendar',
        'ai',
        'integrations',
      ],
      limits: {
        posts: 200,
        storage: 10000, // MB
        analytics: true,
        users: 25,
        integrations: 15,
        ai: true,
        templates: 100,
        support: 'priority',
      },
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      description: 'Solution complète pour grandes organisations',
      price: 'Sur mesure',
      color: 'gold',
      userCount: 12,
      features: [
        'dashboard',
        'posts',
        'analytics',
        'users',
        'settings',
        'integrations',
        'media',
        'templates',
        'calendar',
        'ai',
      ],
      limits: {
        posts: -1, // Illimité
        storage: -1, // Illimité
        analytics: true,
        users: -1, // Illimité
        integrations: -1, // Illimité
        ai: true,
        templates: -1, // Illimité
        support: 'dedicated',
      },
    },
  ])

  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [showCreatePlan, setShowCreatePlan] = useState(false)

  const [selectedRole, setSelectedRole] = useState<string | null>(null)
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)
  const [showCreateRole, setShowCreateRole] = useState(false)
  const [showCreateGroup, setShowCreateGroup] = useState(false)

  const featuresList = [
    {
      id: 'dashboard',
      name: 'Tableau de bord',
      description: "Vue d'ensemble et statistiques principales",
    },
    {
      id: 'posts',
      name: 'Publications',
      description: 'Gestion des posts et contenu',
    },
    {
      id: 'analytics',
      name: 'Analyses',
      description: 'Rapports et métriques détaillées',
    },
    {
      id: 'users',
      name: 'Utilisateurs',
      description: 'Gestion des comptes utilisateurs',
    },
    {
      id: 'settings',
      name: 'Paramètres',
      description: 'Configuration du système',
    },
    {
      id: 'integrations',
      name: 'Intégrations',
      description: 'APIs et services externes',
    },
    {
      id: 'media',
      name: 'Médias',
      description: "Bibliothèque d'images et fichiers",
    },
    {
      id: 'templates',
      name: 'Modèles',
      description: 'Templates et mises en page',
    },
    {
      id: 'calendar',
      name: 'Calendrier',
      description: 'Planification et programmation',
    },
    { id: 'ai', name: 'IA', description: "Outils d'intelligence artificielle" },
  ]

  const permissionActions = [
    { id: 'view', name: 'Voir', description: 'Consulter les éléments' },
    {
      id: 'create',
      name: 'Créer',
      description: 'Ajouter de nouveaux éléments',
    },
    {
      id: 'edit',
      name: 'Modifier',
      description: 'Éditer les éléments existants',
    },
    { id: 'delete', name: 'Supprimer', description: 'Supprimer des éléments' },
  ]

  const sections = [
    { id: 'general', label: 'Général', icon: Settings },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'account', label: 'Compte', icon: User },
    {
      id: 'subscription-management',
      label: 'Gestion Abonnement',
      icon: CreditCard,
    },
    { id: 'integrations', label: 'Intégrations', icon: Zap },
    { id: 'features', label: 'Fonctionnalités', icon: Database },
    { id: 'security', label: 'Sécurité', icon: Shield },
    { id: 'rbac', label: 'Rôles & Permissions', icon: Shield },
    { id: 'subscription-plans', label: "Plans d'abonnement", icon: CreditCard },
    { id: 'translations', label: 'Traductions', icon: Settings },
    { id: 'appearance', label: 'Apparence', icon: Palette },
    { id: 'admin', label: 'Administration', icon: Shield },
    { id: 'system', label: 'Système', icon: Database },
    { id: 'monitoring', label: 'Monitoring', icon: Settings },
    { id: 'advanced-security', label: 'Sécurité Avancée', icon: Shield },
  ]

  // Fonctions de gestion RBAC
  const updateRolePermission = (
    roleId: string,
    feature: string,
    action: string,
    value: boolean
  ) => {
    setRoles(prevRoles =>
      prevRoles.map(role =>
        role.id === roleId
          ? {
              ...role,
              permissions: {
                ...role.permissions,
                [feature]: {
                  ...(role.permissions as any)[feature],
                  [action]: value,
                },
              },
            }
          : role
      )
    )
  }

  const createRole = (roleData: any) => {
    const newRole = {
      id: roleData.name.toLowerCase().replace(/\s+/g, '-'),
      ...roleData,
      userCount: 0,
      permissions: featuresList.reduce(
        (acc, feature) => ({
          ...acc,
          [feature.id]: {
            view: false,
            create: false,
            edit: false,
            delete: false,
          },
        }),
        {}
      ),
    }
    setRoles(prev => [...prev, newRole])
  }

  const deleteRole = (roleId: string) => {
    if (roles.find(r => r.id === roleId)?.userCount === 0) {
      setRoles(prev => prev.filter(role => role.id !== roleId))
      setGroups(prev =>
        prev.map(group =>
          group.roleId === roleId ? { ...group, roleId: 'viewer' } : group
        )
      )
    }
  }

  const createGroup = (groupData: any) => {
    const newGroup = {
      id: groupData.name.toLowerCase().replace(/\s+/g, '-'),
      ...groupData,
      userCount: 0,
    }
    setGroups(prev => [...prev, newGroup])
  }

  const updateGroupRole = (groupId: string, roleId: string) => {
    setGroups(prev =>
      prev.map(group => (group.id === groupId ? { ...group, roleId } : group))
    )
  }

  const updateGroupFeatures = (groupId: string, features: string[]) => {
    setGroups(prev =>
      prev.map(group => (group.id === groupId ? { ...group, features } : group))
    )
  }

  const deleteGroup = (groupId: string) => {
    setGroups(prev => prev.filter(group => group.id !== groupId))
  }

  // Fonctions de gestion des plans d'abonnement
  const createPlan = (planData: any) => {
    const newPlan = {
      id: planData.name.toLowerCase().replace(/\s+/g, '-'),
      ...planData,
      userCount: 0,
    }
    setSubscriptionPlans(prev => [...prev, newPlan])
  }

  const updatePlanFeatures = (planId: string, features: string[]) => {
    setSubscriptionPlans(prev =>
      prev.map(plan => (plan.id === planId ? { ...plan, features } : plan))
    )
  }

  const updatePlanLimits = (planId: string, limits: any) => {
    setSubscriptionPlans(prev =>
      prev.map(plan =>
        plan.id === planId
          ? { ...plan, limits: { ...plan.limits, ...limits } }
          : plan
      )
    )
  }

  const deletePlan = (planId: string) => {
    if (subscriptionPlans.find(p => p.id === planId)?.userCount === 0) {
      setSubscriptionPlans(prev => prev.filter(plan => plan.id !== planId))
    }
  }

  const handleSave = async () => {
    setSaving(true)
    // Simuler la sauvegarde
    await new Promise(resolve => setTimeout(resolve, 1000))
    setSaving(false)
  }

  const toggleApiKeyVisibility = (service: string) => {
    setShowApiKeys(prev => ({
      ...prev,
      [service]: !prev[service],
    }))
  }

  const updateIntegration = (service: string, field: string, value: any) => {
    setIntegrations(prev => ({
      ...prev,
      [service]: {
        ...prev[service as keyof typeof prev],
        [field]: value,
      },
    }))
  }

  return (
    <div className='p-6 space-y-8'>
      {/* Navigation entre profil et paramètres */}
      <ProfileSettingsNavigation />

      {/* En-tête */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold'>Paramètres</h1>
          <p className='text-gray-500 mt-1'>
            Configurez votre application et vos intégrations
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            'Sauvegarde...'
          ) : (
            <>
              <Save className='h-4 w-4 mr-2' />
              Sauvegarder
            </>
          )}
        </Button>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-4 gap-8'>
        {/* Navigation des sections */}
        <div className='lg:col-span-1'>
          <div className='space-y-1'>
            {sections.map(({ id, label, icon: Icon }) => (
              <Link
                key={id}
                href={`?section=${id}`}
                scroll={false}
                className={`w-full flex items-center gap-3 px-3 py-2 text-left rounded-md transition-colors no-underline ${
                  activeSection === id
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                onClick={() => setActiveSection(id)}
              >
                <Icon className='h-4 w-4' />
                {label}
              </Link>
            ))}
          </div>
        </div>

        {/* Contenu des sections */}
        <div className='lg:col-span-3'>
          {/* Affichage dynamique de la section active */}
          {sections.some(s => s.id === activeSection) ? null : (
            <div className='p-8 text-center text-gray-500'>
              Section inconnue ou non disponible.
            </div>
          )}

          {activeSection === 'general' && (
            <Card>
              <CardHeader>
                <CardTitle>Paramètres généraux</CardTitle>
                <CardDescription>
                  Configurez les paramètres de base de votre application
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Langue
                    </label>
                    <Select
                      value={generalSettings.language}
                      onValueChange={value =>
                        setGeneralSettings({
                          ...generalSettings,
                          language: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='fr'>Français</SelectItem>
                        <SelectItem value='en'>Anglais</SelectItem>
                        <SelectItem value='es'>Espagnol</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Thème
                    </label>
                    <Select
                      value={generalSettings.theme}
                      onValueChange={value =>
                        setGeneralSettings({ ...generalSettings, theme: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='light'>Clair</SelectItem>
                        <SelectItem value='dark'>Sombre</SelectItem>
                        <SelectItem value='system'>Système</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className='flex items-center justify-between'>
                  <div>
                    <h4 className='font-medium'>Notifications</h4>
                    <p className='text-sm text-gray-600'>
                      Recevoir des notifications pour les événements importants
                    </p>
                  </div>
                  <Switch
                    checked={generalSettings.notifications}
                    onCheckedChange={checked =>
                      setGeneralSettings({
                        ...generalSettings,
                        notifications: checked,
                      })
                    }
                  />
                </div>
                <div className='flex items-center justify-between'>
                  <div>
                    <h4 className='font-medium'>Sauvegarde automatique</h4>
                    <p className='text-sm text-gray-600'>
                      Sauvegarder automatiquement vos modifications
                    </p>
                  </div>
                  <Switch
                    checked={generalSettings.autoSave}
                    onCheckedChange={checked =>
                      setGeneralSettings({
                        ...generalSettings,
                        autoSave: checked,
                      })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === 'account' && (
            <Card>
              <CardHeader>
                <CardTitle>Paramètres du compte</CardTitle>
                <CardDescription>
                  Gérez les paramètres de votre compte et de votre abonnement
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-8'>
                <div className='border rounded-lg p-4 bg-gray-50'>
                  <h4 className='font-medium mb-2'>Détails de l'abonnement</h4>
                  <div className='flex items-center gap-4 mb-2'>
                    <Badge
                      variant={
                        accountSettings.subscription === 'gratuit'
                          ? 'outline'
                          : 'default'
                      }
                    >
                      {accountSettings.subscription === 'gratuit'
                        ? 'Gratuit'
                        : accountSettings.subscription === 'premium'
                          ? 'Premium'
                          : 'Pro'}
                    </Badge>
                    {accountSettings.subscription !== 'pro' && (
                      <Button
                        size='sm'
                        variant='secondary'
                        onClick={() =>
                          setAccountSettings({
                            ...accountSettings,
                            subscription: 'pro',
                          })
                        }
                      >
                        Mettre à niveau
                      </Button>
                    )}
                  </div>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Email de facturation
                      </label>
                      <Input
                        value={accountSettings.billingEmail}
                        onChange={e =>
                          setAccountSettings({
                            ...accountSettings,
                            billingEmail: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Méthode de paiement
                      </label>
                      <div className='flex items-center justify-between'>
                        <span className='text-sm'>
                          {accountSettings.paymentMethod}
                        </span>
                        <Button size='sm' variant='outline'>
                          Modifier
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className='flex items-center justify-between mt-4'>
                    <div>
                      <h4 className='font-medium'>
                        Renouvellement automatique
                      </h4>
                      <p className='text-sm text-gray-600'>
                        Renouveler automatiquement votre abonnement
                      </p>
                    </div>
                    <Switch
                      checked={accountSettings.autoRenewal}
                      onCheckedChange={checked =>
                        setAccountSettings({
                          ...accountSettings,
                          autoRenewal: checked,
                        })
                      }
                    />
                  </div>
                </div>
                <div>
                  <h4 className='font-medium mb-4'>
                    Changement de mot de passe
                  </h4>
                  <div className='space-y-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Mot de passe actuel
                      </label>
                      <Input type='password' placeholder='••••••••' />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Nouveau mot de passe
                      </label>
                      <Input type='password' placeholder='••••••••' />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Confirmer le nouveau mot de passe
                      </label>
                      <Input type='password' placeholder='••••••••' />
                    </div>
                    <Button>Changer le mot de passe</Button>
                  </div>
                </div>
                <div className='border rounded-lg p-4 bg-red-50 border-red-200'>
                  <h4 className='font-medium text-red-800 mb-2'>
                    Zone de danger
                  </h4>
                  <div className='space-y-4'>
                    <div>
                      <p className='text-sm text-red-700 mb-2'>
                        Exporter toutes vos données avant suppression
                      </p>
                      <Button size='sm' variant='outline'>
                        Exporter mes données
                      </Button>
                    </div>
                    <div>
                      <p className='text-sm text-red-700 mb-2'>
                        Supprimer définitivement votre compte et toutes vos
                        données
                      </p>
                      <Button size='sm' variant='destructive'>
                        Supprimer mon compte
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === 'notifications' && (
            <Card>
              <CardHeader>
                <CardTitle>Paramètres de notification</CardTitle>
                <CardDescription>
                  Gérez vos préférences de notification
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div className='flex items-center justify-between'>
                  <div>
                    <h4 className='font-medium'>Notifications par email</h4>
                    <p className='text-sm text-gray-600'>
                      Recevoir des notifications par email
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.emailNotifications}
                    onCheckedChange={checked =>
                      setNotificationSettings({
                        ...notificationSettings,
                        emailNotifications: checked,
                      })
                    }
                  />
                </div>
                <div className='flex items-center justify-between'>
                  <div>
                    <h4 className='font-medium'>Notifications push</h4>
                    <p className='text-sm text-gray-600'>
                      Recevoir des notifications push dans le navigateur
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.pushNotifications}
                    onCheckedChange={checked =>
                      setNotificationSettings({
                        ...notificationSettings,
                        pushNotifications: checked,
                      })
                    }
                  />
                </div>
                <div className='flex items-center justify-between'>
                  <div>
                    <h4 className='font-medium'>Emails marketing</h4>
                    <p className='text-sm text-gray-600'>
                      Recevoir des emails sur les nouvelles fonctionnalités et
                      promotions
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.marketingEmails}
                    onCheckedChange={checked =>
                      setNotificationSettings({
                        ...notificationSettings,
                        marketingEmails: checked,
                      })
                    }
                  />
                </div>
                <div className='flex items-center justify-between'>
                  <div>
                    <h4 className='font-medium'>Résumé hebdomadaire</h4>
                    <p className='text-sm text-gray-600'>
                      Recevoir un résumé de votre activité chaque semaine
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.weeklyDigest}
                    onCheckedChange={checked =>
                      setNotificationSettings({
                        ...notificationSettings,
                        weeklyDigest: checked,
                      })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === 'features' && (
            <Card>
              <CardHeader>
                <CardTitle>Fonctionnalités de l'application</CardTitle>
                <CardDescription>
                  Activez ou désactivez les fonctionnalités selon vos besoins
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div className='grid gap-6'>
                  {[
                    {
                      key: 'aiSuggestions',
                      label: 'Suggestions IA',
                      description:
                        'Obtenir des suggestions de contenu générées par IA',
                    },
                    {
                      key: 'autoPublish',
                      label: 'Publication automatique',
                      description:
                        'Publier automatiquement le contenu aux heures programmées',
                    },
                    {
                      key: 'analytics',
                      label: 'Analytiques avancées',
                      description:
                        'Accéder aux statistiques détaillées de performance',
                    },
                    {
                      key: 'scheduling',
                      label: 'Planification de contenu',
                      description:
                        "Planifier la publication de vos contenus à l'avance",
                    },
                    {
                      key: 'templates',
                      label: 'Modèles de contenu',
                      description:
                        'Utiliser des modèles prédéfinis pour créer du contenu',
                    },
                    {
                      key: 'collaboration',
                      label: "Collaboration d'équipe",
                      description:
                        "Inviter des membres d'équipe et collaborer sur les projets",
                    },
                    {
                      key: 'advancedEditor',
                      label: 'Éditeur avancé',
                      description:
                        "Accéder aux fonctionnalités avancées de l'éditeur",
                    },
                    {
                      key: 'apiAccess',
                      label: 'Accès API',
                      description:
                        "Utiliser l'API pour intégrer avec d'autres applications",
                    },
                  ].map(feature => (
                    <div
                      key={feature.key}
                      className='flex items-center justify-between'
                    >
                      <div>
                        <h4 className='font-medium'>{feature.label}</h4>
                        <p className='text-sm text-gray-600'>
                          {feature.description}
                        </p>
                      </div>
                      <Switch
                        checked={features[feature.key as keyof typeof features]}
                        onCheckedChange={checked =>
                          setFeatures({ ...features, [feature.key]: checked })
                        }
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === 'integrations' && (
            <div className='space-y-6'>
              {/* Stripe */}
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Badge
                      variant={
                        integrations.stripe.enabled ? 'default' : 'secondary'
                      }
                    >
                      {integrations.stripe.enabled ? 'Activé' : 'Désactivé'}
                    </Badge>
                    Stripe - Paiements
                  </CardTitle>
                  <CardDescription>
                    Configurez Stripe pour gérer les paiements
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='flex items-center justify-between'>
                    <span>Activer Stripe</span>
                    <Switch
                      checked={integrations.stripe.enabled}
                      onCheckedChange={checked =>
                        updateIntegration('stripe', 'enabled', checked)
                      }
                    />
                  </div>
                  {integrations.stripe.enabled && (
                    <div className='space-y-4'>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                          Clé API Stripe
                        </label>
                        <div className='relative'>
                          <Input
                            type={showApiKeys['stripe'] ? 'text' : 'password'}
                            value={integrations.stripe.apiKey}
                            onChange={e =>
                              updateIntegration(
                                'stripe',
                                'apiKey',
                                e.target.value
                              )
                            }
                            placeholder='sk_...'
                          />
                          <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            className='absolute right-0 top-0 h-full px-3'
                            onClick={() => toggleApiKeyVisibility('stripe')}
                          >
                            {showApiKeys['stripe'] ? (
                              <EyeOff className='h-4 w-4' />
                            ) : (
                              <Eye className='h-4 w-4' />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                          Secret Webhook
                        </label>
                        <Input
                          value={integrations.stripe.webhookSecret}
                          onChange={e =>
                            updateIntegration(
                              'stripe',
                              'webhookSecret',
                              e.target.value
                            )
                          }
                          placeholder='whsec_...'
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* OpenAI */}
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Badge
                      variant={
                        integrations.openai.enabled ? 'default' : 'secondary'
                      }
                    >
                      {integrations.openai.enabled ? 'Activé' : 'Désactivé'}
                    </Badge>
                    OpenAI - IA Générative
                  </CardTitle>
                  <CardDescription>
                    Configurez OpenAI pour les fonctionnalités d'IA
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='flex items-center justify-between'>
                    <span>Activer OpenAI</span>
                    <Switch
                      checked={integrations.openai.enabled}
                      onCheckedChange={checked =>
                        updateIntegration('openai', 'enabled', checked)
                      }
                    />
                  </div>
                  {integrations.openai.enabled && (
                    <div className='space-y-4'>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                          Clé API OpenAI
                        </label>
                        <div className='relative'>
                          <Input
                            type={showApiKeys['openai'] ? 'text' : 'password'}
                            value={integrations.openai.apiKey}
                            onChange={e =>
                              updateIntegration(
                                'openai',
                                'apiKey',
                                e.target.value
                              )
                            }
                            placeholder='sk-...'
                          />
                          <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            className='absolute right-0 top-0 h-full px-3'
                            onClick={() => toggleApiKeyVisibility('openai')}
                          >
                            {showApiKeys['openai'] ? (
                              <EyeOff className='h-4 w-4' />
                            ) : (
                              <Eye className='h-4 w-4' />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                          Organisation
                        </label>
                        <Input
                          value={integrations.openai.organization}
                          onChange={e =>
                            updateIntegration(
                              'openai',
                              'organization',
                              e.target.value
                            )
                          }
                          placeholder='org-...'
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Réseaux sociaux */}
              {[
                {
                  key: 'facebook',
                  name: 'Facebook',
                  fields: ['appId', 'appSecret', 'accessToken'],
                },
                {
                  key: 'instagram',
                  name: 'Instagram',
                  fields: ['clientId', 'clientSecret', 'accessToken'],
                },
                {
                  key: 'googleBusiness',
                  name: 'Google Business',
                  fields: ['clientId', 'clientSecret', 'refreshToken'],
                },
                {
                  key: 'linkedin',
                  name: 'LinkedIn',
                  fields: ['clientId', 'clientSecret', 'accessToken'],
                },
                {
                  key: 'twitter',
                  name: 'Twitter (X)',
                  fields: ['apiKey', 'apiSecret', 'bearerToken'],
                },
                {
                  key: 'tiktok',
                  name: 'TikTok',
                  fields: ['clientKey', 'clientSecret', 'accessToken'],
                },
              ].map(social => {
                const integration =
                  integrations[social.key as keyof typeof integrations]
                return (
                  <Card key={social.key}>
                    <CardHeader>
                      <CardTitle className='flex items-center gap-2'>
                        <Badge
                          variant={
                            integration.enabled ? 'default' : 'secondary'
                          }
                        >
                          {integration.enabled ? 'Activé' : 'Désactivé'}
                        </Badge>
                        {social.name}
                      </CardTitle>
                      <CardDescription>
                        Configurez {social.name} pour la publication automatique
                      </CardDescription>
                    </CardHeader>
                    <CardContent className='space-y-4'>
                      <div className='flex items-center justify-between'>
                        <span>Activer {social.name}</span>
                        <Switch
                          checked={integration.enabled}
                          onCheckedChange={checked =>
                            updateIntegration(social.key, 'enabled', checked)
                          }
                        />
                      </div>
                      {integration.enabled && (
                        <div className='space-y-4'>
                          {social.fields.map(field => (
                            <div key={field}>
                              <label className='block text-sm font-medium text-gray-700 mb-2 capitalize'>
                                {field.replace(/([A-Z])/g, ' $1').toLowerCase()}
                              </label>
                              <div className='relative'>
                                <Input
                                  type={
                                    showApiKeys[`${social.key}_${field}`]
                                      ? 'text'
                                      : 'password'
                                  }
                                  value={(integration as any)[field] || ''}
                                  onChange={e =>
                                    updateIntegration(
                                      social.key,
                                      field,
                                      e.target.value
                                    )
                                  }
                                  placeholder={`${field}...`}
                                />
                                <Button
                                  type='button'
                                  variant='ghost'
                                  size='sm'
                                  className='absolute right-0 top-0 h-full px-3'
                                  onClick={() =>
                                    toggleApiKeyVisibility(
                                      `${social.key}_${field}`
                                    )
                                  }
                                >
                                  {showApiKeys[`${social.key}_${field}`] ? (
                                    <EyeOff className='h-4 w-4' />
                                  ) : (
                                    <Eye className='h-4 w-4' />
                                  )}
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}

          {activeSection === 'security' && (
            <Card>
              <CardHeader>
                <CardTitle>Paramètres de sécurité</CardTitle>
                <CardDescription>
                  Gérez la sécurité et la confidentialité de votre compte
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div>
                  <h4 className='font-medium mb-4'>
                    Authentification à deux facteurs
                  </h4>
                  <div className='flex items-center justify-between p-4 border rounded-lg'>
                    <div>
                      <span className='font-medium'>2FA désactivé</span>
                      <p className='text-sm text-gray-600'>
                        Sécurisez votre compte avec l'authentification à deux
                        facteurs
                      </p>
                    </div>
                    <Button variant='outline'>Activer 2FA</Button>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className='font-medium mb-4'>Sessions actives</h4>
                  <div className='space-y-3'>
                    <div className='flex items-center justify-between p-3 border rounded-lg'>
                      <div>
                        <p className='font-medium'>
                          Navigateur Windows - Chrome
                        </p>
                        <p className='text-sm text-gray-600'>
                          Paris, France • Actuel
                        </p>
                      </div>
                      <Badge variant='outline'>Actuel</Badge>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className='font-medium mb-4'>
                    Sauvegarde et exportation
                  </h4>
                  <div className='space-y-3'>
                    <Button variant='outline' className='w-full'>
                      Télécharger mes données
                    </Button>
                    <Button variant='outline' className='w-full'>
                      Exporter la configuration
                    </Button>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className='font-medium mb-4 text-red-600'>
                    Zone de danger
                  </h4>
                  <div className='space-y-3 p-4 border border-red-200 rounded-lg bg-red-50'>
                    <Button variant='destructive' className='w-full'>
                      Supprimer mon compte
                    </Button>
                    <p className='text-sm text-red-600'>
                      Cette action est irréversible. Toutes vos données seront
                      définitivement supprimées.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === 'admin' && (
            <Card>
              <CardHeader>
                <CardTitle>Paramètres d'administration</CardTitle>
                <CardDescription>
                  Configurez les paramètres avancés de l'application
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div className='grid gap-6'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>
                        Inscription des utilisateurs
                      </h4>
                      <p className='text-sm text-gray-600'>
                        Permettre aux nouveaux utilisateurs de s'inscrire
                      </p>
                    </div>
                    <Switch
                      checked={adminSettings.userRegistration}
                      onCheckedChange={checked =>
                        setAdminSettings({
                          ...adminSettings,
                          userRegistration: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>
                        Vérification email obligatoire
                      </h4>
                      <p className='text-sm text-gray-600'>
                        Exiger la vérification de l'email lors de l'inscription
                      </p>
                    </div>
                    <Switch
                      checked={adminSettings.emailVerification}
                      onCheckedChange={checked =>
                        setAdminSettings({
                          ...adminSettings,
                          emailVerification: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Mode modération</h4>
                      <p className='text-sm text-gray-600'>
                        Modérer tous les contenus avant publication
                      </p>
                    </div>
                    <Switch
                      checked={adminSettings.moderationMode}
                      onCheckedChange={checked =>
                        setAdminSettings({
                          ...adminSettings,
                          moderationMode: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Mode maintenance</h4>
                      <p className='text-sm text-gray-600'>
                        Activer le mode maintenance pour l'application
                      </p>
                    </div>
                    <Switch
                      checked={adminSettings.maintenanceMode}
                      onCheckedChange={checked =>
                        setAdminSettings({
                          ...adminSettings,
                          maintenanceMode: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Sauvegarde automatique</h4>
                      <p className='text-sm text-gray-600'>
                        Effectuer des sauvegardes automatiques de la base de
                        données
                      </p>
                    </div>
                    <Switch
                      checked={adminSettings.backupEnabled}
                      onCheckedChange={checked =>
                        setAdminSettings({
                          ...adminSettings,
                          backupEnabled: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>
                        Protection contre la force brute
                      </h4>
                      <p className='text-sm text-gray-600'>
                        Bloquer temporairement les tentatives de connexion
                        répétées
                      </p>
                    </div>
                    <Switch
                      checked={adminSettings.bruteForceProtection}
                      onCheckedChange={checked =>
                        setAdminSettings({
                          ...adminSettings,
                          bruteForceProtection: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Filtrage de contenu</h4>
                      <p className='text-sm text-gray-600'>
                        Filtrer automatiquement le contenu inapproprié
                      </p>
                    </div>
                    <Switch
                      checked={adminSettings.contentFiltering}
                      onCheckedChange={checked =>
                        setAdminSettings({
                          ...adminSettings,
                          contentFiltering: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Mises à jour automatiques</h4>
                      <p className='text-sm text-gray-600'>
                        Installer automatiquement les mises à jour de sécurité
                      </p>
                    </div>
                    <Switch
                      checked={adminSettings.automaticUpdates}
                      onCheckedChange={checked =>
                        setAdminSettings({
                          ...adminSettings,
                          automaticUpdates: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>
                        Rapport d'erreurs automatique
                      </h4>
                      <p className='text-sm text-gray-600'>
                        Envoyer automatiquement les rapports d'erreurs
                      </p>
                    </div>
                    <Switch
                      checked={adminSettings.errorReporting}
                      onCheckedChange={checked =>
                        setAdminSettings({
                          ...adminSettings,
                          errorReporting: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Monitoring de performance</h4>
                      <p className='text-sm text-gray-600'>
                        Surveiller les performances du système en temps réel
                      </p>
                    </div>
                    <Switch
                      checked={adminSettings.performanceMonitoring}
                      onCheckedChange={checked =>
                        setAdminSettings({
                          ...adminSettings,
                          performanceMonitoring: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Liste blanche IP</h4>
                      <p className='text-sm text-gray-600'>
                        Autoriser seulement certaines adresses IP
                      </p>
                    </div>
                    <Switch
                      checked={adminSettings.ipWhitelisting}
                      onCheckedChange={checked =>
                        setAdminSettings({
                          ...adminSettings,
                          ipWhitelisting: checked,
                        })
                      }
                    />
                  </div>
                </div>
                <Separator />
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Niveau de log
                    </label>
                    <Select
                      value={adminSettings.logLevel}
                      onValueChange={value =>
                        setAdminSettings({ ...adminSettings, logLevel: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='error'>Erreur</SelectItem>
                        <SelectItem value='warn'>Avertissement</SelectItem>
                        <SelectItem value='info'>Information</SelectItem>
                        <SelectItem value='debug'>Debug</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Taille max fichier (MB)
                    </label>
                    <Input
                      value={adminSettings.maxFileSize}
                      onChange={e =>
                        setAdminSettings({
                          ...adminSettings,
                          maxFileSize: e.target.value,
                        })
                      }
                      placeholder='10'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Timeout session (min)
                    </label>
                    <Input
                      value={adminSettings.sessionTimeout}
                      onChange={e =>
                        setAdminSettings({
                          ...adminSettings,
                          sessionTimeout: e.target.value,
                        })
                      }
                      placeholder='60'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Limite API (req/h)
                    </label>
                    <Input
                      value={adminSettings.apiRateLimit}
                      onChange={e =>
                        setAdminSettings({
                          ...adminSettings,
                          apiRateLimit: e.target.value,
                        })
                      }
                      placeholder='1000'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Intervalle sauvegarde auto (h)
                    </label>
                    <Input
                      value={adminSettings.autoBackupInterval}
                      onChange={e =>
                        setAdminSettings({
                          ...adminSettings,
                          autoBackupInterval: e.target.value,
                        })
                      }
                      placeholder='24'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Utilisateurs max simultanés
                    </label>
                    <Input
                      value={adminSettings.maxConcurrentUsers}
                      onChange={e =>
                        setAdminSettings({
                          ...adminSettings,
                          maxConcurrentUsers: e.target.value,
                        })
                      }
                      placeholder='500'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Quota email/heure
                    </label>
                    <Input
                      value={adminSettings.emailQuotaPerHour}
                      onChange={e =>
                        setAdminSettings({
                          ...adminSettings,
                          emailQuotaPerHour: e.target.value,
                        })
                      }
                      placeholder='100'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Quota stockage (GB)
                    </label>
                    <Input
                      value={adminSettings.storageQuotaGB}
                      onChange={e =>
                        setAdminSettings({
                          ...adminSettings,
                          storageQuotaGB: e.target.value,
                        })
                      }
                      placeholder='100'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Rétention logs audit (jours)
                    </label>
                    <Input
                      value={adminSettings.auditLogRetention}
                      onChange={e =>
                        setAdminSettings({
                          ...adminSettings,
                          auditLogRetention: e.target.value,
                        })
                      }
                      placeholder='90'
                    />
                  </div>
                </div>
                <div className='flex gap-4'>
                  <Link
                    href='/dashboard/admin/users'
                    className='inline-flex items-center justify-center h-10 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground'
                  >
                    Gérer les utilisateurs
                  </Link>
                  <Link
                    href='/dashboard/admin/database'
                    className='inline-flex items-center justify-center h-10 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground'
                  >
                    Base de données
                  </Link>
                  <Link
                    href='/dashboard/admin'
                    className='inline-flex items-center justify-center h-10 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground'
                  >
                    Panneau d'admin
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === 'system' && (
            <Card>
              <CardHeader>
                <CardTitle>Paramètres système</CardTitle>
                <CardDescription>
                  Configurez les paramètres de performance et de sécurité du
                  système
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div className='grid gap-6'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Cache activé</h4>
                      <p className='text-sm text-gray-600'>
                        Utiliser le cache pour améliorer les performances
                      </p>
                    </div>
                    <Switch
                      checked={systemSettings.cacheEnabled}
                      onCheckedChange={checked =>
                        setSystemSettings({
                          ...systemSettings,
                          cacheEnabled: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Compression activée</h4>
                      <p className='text-sm text-gray-600'>
                        Compresser les réponses pour réduire la bande passante
                      </p>
                    </div>
                    <Switch
                      checked={systemSettings.compressionEnabled}
                      onCheckedChange={checked =>
                        setSystemSettings({
                          ...systemSettings,
                          compressionEnabled: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>CDN activé</h4>
                      <p className='text-sm text-gray-600'>
                        Utiliser un CDN pour servir les ressources statiques
                      </p>
                    </div>
                    <Switch
                      checked={systemSettings.cdnEnabled}
                      onCheckedChange={checked =>
                        setSystemSettings({
                          ...systemSettings,
                          cdnEnabled: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>SSL forcé</h4>
                      <p className='text-sm text-gray-600'>
                        Forcer l'utilisation de HTTPS
                      </p>
                    </div>
                    <Switch
                      checked={systemSettings.sslForced}
                      onCheckedChange={checked =>
                        setSystemSettings({
                          ...systemSettings,
                          sslForced: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Mode debug</h4>
                      <p className='text-sm text-gray-600'>
                        Activer le mode debug (uniquement en développement)
                      </p>
                    </div>
                    <Switch
                      checked={systemSettings.debugMode}
                      onCheckedChange={checked =>
                        setSystemSettings({
                          ...systemSettings,
                          debugMode: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>
                        Optimisation base de données
                      </h4>
                      <p className='text-sm text-gray-600'>
                        Optimiser automatiquement les requêtes de base de
                        données
                      </p>
                    </div>
                    <Switch
                      checked={systemSettings.databaseOptimization}
                      onCheckedChange={checked =>
                        setSystemSettings({
                          ...systemSettings,
                          databaseOptimization: checked,
                        })
                      }
                    />
                  </div>
                </div>
                <Separator />
                <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                  <Card className='p-4'>
                    <h4 className='font-medium text-green-600 mb-2'>
                      Statut serveur
                    </h4>
                    <Badge variant='default' className='bg-green-600'>
                      En ligne
                    </Badge>
                  </Card>
                  <Card className='p-4'>
                    <h4 className='font-medium text-blue-600 mb-2'>
                      Utilisateurs actifs
                    </h4>
                    <span className='text-2xl font-bold'>1,234</span>
                  </Card>
                  <Card className='p-4'>
                    <h4 className='font-medium text-purple-600 mb-2'>Uptime</h4>
                    <span className='text-2xl font-bold'>99.9%</span>
                  </Card>
                </div>
                <div className='flex gap-4'>
                  <Button variant='outline'>Vider le cache</Button>
                  <Button variant='outline'>Redémarrer les services</Button>
                  <Button variant='outline'>Voir les logs système</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === 'rbac' && (
            <div className='space-y-6'>
              {/* En-tête RBAC */}
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Shield className='h-5 w-5' />
                    Gestion des rôles et permissions (RBAC)
                  </CardTitle>
                  <CardDescription>
                    Configurez les rôles, groupes et permissions pour contrôler
                    l'accès aux fonctionnalités
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
                    <div className='bg-blue-50 p-4 rounded-lg'>
                      <div className='flex items-center gap-2 mb-2'>
                        <Users className='h-4 w-4 text-blue-600' />
                        <span className='text-sm font-medium text-blue-600'>
                          Total Utilisateurs
                        </span>
                      </div>
                      <span className='text-2xl font-bold text-blue-700'>
                        {roles.reduce((sum, role) => sum + role.userCount, 0)}
                      </span>
                    </div>
                    <div className='bg-green-50 p-4 rounded-lg'>
                      <div className='flex items-center gap-2 mb-2'>
                        <Shield className='h-4 w-4 text-green-600' />
                        <span className='text-sm font-medium text-green-600'>
                          Rôles Actifs
                        </span>
                      </div>
                      <span className='text-2xl font-bold text-green-700'>
                        {roles.length}
                      </span>
                    </div>
                    <div className='bg-purple-50 p-4 rounded-lg'>
                      <div className='flex items-center gap-2 mb-2'>
                        <UserPlus className='h-4 w-4 text-purple-600' />
                        <span className='text-sm font-medium text-purple-600'>
                          Groupes
                        </span>
                      </div>
                      <span className='text-2xl font-bold text-purple-700'>
                        {groups.length}
                      </span>
                    </div>
                    <div className='bg-orange-50 p-4 rounded-lg'>
                      <div className='flex items-center gap-2 mb-2'>
                        <Database className='h-4 w-4 text-orange-600' />
                        <span className='text-sm font-medium text-orange-600'>
                          Fonctionnalités
                        </span>
                      </div>
                      <span className='text-2xl font-bold text-orange-700'>
                        {featuresList.length}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className='grid grid-cols-1 xl:grid-cols-2 gap-6'>
                {/* Section Rôles */}
                <Card>
                  <CardHeader>
                    <div className='flex items-center justify-between'>
                      <div>
                        <CardTitle className='flex items-center gap-2'>
                          <Users className='h-4 w-4' />
                          Rôles ({roles.length})
                        </CardTitle>
                        <CardDescription>
                          Définissez les permissions par rôle
                        </CardDescription>
                      </div>
                      <Button
                        onClick={() => setShowCreateRole(true)}
                        className='flex items-center gap-2'
                      >
                        <Plus className='h-4 w-4' />
                        Nouveau rôle
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className='space-y-3'>
                      {roles.map(role => (
                        <div
                          key={role.id}
                          className='p-4 border rounded-lg hover:bg-gray-50'
                        >
                          <div className='flex items-center justify-between mb-2'>
                            <div className='flex items-center gap-3'>
                              <div
                                className={`w-3 h-3 rounded-full bg-${role.color}-500`}
                              ></div>
                              <div>
                                <h4 className='font-medium'>{role.name}</h4>
                                <p className='text-sm text-gray-600'>
                                  {role.description}
                                </p>
                              </div>
                            </div>
                            <div className='flex items-center gap-2'>
                              <Badge variant='outline'>
                                {role.userCount} utilisateurs
                              </Badge>
                              <Button
                                variant='ghost'
                                size='sm'
                                onClick={() =>
                                  setSelectedRole(
                                    selectedRole === role.id ? null : role.id
                                  )
                                }
                              >
                                <Edit className='h-4 w-4' />
                              </Button>
                              {role.id !== 'admin' && role.userCount === 0 && (
                                <Button
                                  variant='ghost'
                                  size='sm'
                                  onClick={() => deleteRole(role.id)}
                                >
                                  <Trash2 className='h-4 w-4' />
                                </Button>
                              )}
                            </div>
                          </div>

                          {selectedRole === role.id && (
                            <div className='mt-4 space-y-4 border-t pt-4'>
                              <h5 className='font-medium'>
                                Permissions détaillées
                              </h5>
                              <div className='grid gap-3'>
                                {featuresList.map(feature => (
                                  <div
                                    key={feature.id}
                                    className='flex items-center justify-between p-3 bg-gray-50 rounded-lg'
                                  >
                                    <div>
                                      <h6 className='font-medium text-sm'>
                                        {feature.name}
                                      </h6>
                                      <p className='text-xs text-gray-600'>
                                        {feature.description}
                                      </p>
                                    </div>
                                    <div className='flex gap-2'>
                                      {permissionActions.map(action => (
                                        <div
                                          key={action.id}
                                          className='flex flex-col items-center gap-1'
                                        >
                                          <Switch
                                            checked={
                                              (role.permissions as any)[
                                                feature.id
                                              ]?.[action.id] || false
                                            }
                                            onCheckedChange={checked =>
                                              updateRolePermission(
                                                role.id,
                                                feature.id,
                                                action.id,
                                                checked
                                              )
                                            }
                                          />
                                          <span className='text-xs text-gray-500'>
                                            {action.name}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Section Groupes */}
                <Card>
                  <CardHeader>
                    <div className='flex items-center justify-between'>
                      <div>
                        <CardTitle className='flex items-center gap-2'>
                          <UserPlus className='h-4 w-4' />
                          Groupes ({groups.length})
                        </CardTitle>
                        <CardDescription>
                          Organisez les utilisateurs par équipes
                        </CardDescription>
                      </div>
                      <Button
                        onClick={() => setShowCreateGroup(true)}
                        className='flex items-center gap-2'
                      >
                        <Plus className='h-4 w-4' />
                        Nouveau groupe
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className='space-y-3'>
                      {groups.map(group => (
                        <div
                          key={group.id}
                          className='p-4 border rounded-lg hover:bg-gray-50'
                        >
                          <div className='flex items-center justify-between mb-2'>
                            <div>
                              <h4 className='font-medium'>{group.name}</h4>
                              <p className='text-sm text-gray-600'>
                                {group.description}
                              </p>
                            </div>
                            <div className='flex items-center gap-2'>
                              <Badge variant='outline'>
                                {group.userCount} membres
                              </Badge>
                              <Button
                                variant='ghost'
                                size='sm'
                                onClick={() =>
                                  setSelectedGroup(
                                    selectedGroup === group.id ? null : group.id
                                  )
                                }
                              >
                                <Edit className='h-4 w-4' />
                              </Button>
                              <Button
                                variant='ghost'
                                size='sm'
                                onClick={() => deleteGroup(group.id)}
                              >
                                <Trash2 className='h-4 w-4' />
                              </Button>
                            </div>
                          </div>

                          <div className='flex items-center gap-2 mb-2'>
                            <span className='text-sm font-medium'>Rôle:</span>
                            <Badge
                              className={`bg-${roles.find(r => r.id === group.roleId)?.color}-500`}
                            >
                              {roles.find(r => r.id === group.roleId)?.name}
                            </Badge>
                          </div>

                          {selectedGroup === group.id && (
                            <div className='mt-4 space-y-4 border-t pt-4'>
                              <div>
                                <label className='block text-sm font-medium mb-2'>
                                  Assigner un rôle
                                </label>
                                <Select
                                  value={group.roleId}
                                  onValueChange={value =>
                                    updateGroupRole(group.id, value)
                                  }
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {roles.map(role => (
                                      <SelectItem key={role.id} value={role.id}>
                                        {role.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div>
                                <label className='block text-sm font-medium mb-2'>
                                  Fonctionnalités accessibles
                                </label>
                                <div className='grid grid-cols-2 gap-2'>
                                  {featuresList.map(feature => (
                                    <div
                                      key={feature.id}
                                      className='flex items-center gap-2'
                                    >
                                      <Switch
                                        checked={group.features.includes(
                                          feature.id
                                        )}
                                        onCheckedChange={checked => {
                                          const newFeatures = checked
                                            ? [...group.features, feature.id]
                                            : group.features.filter(
                                                f => f !== feature.id
                                              )
                                          updateGroupFeatures(
                                            group.id,
                                            newFeatures
                                          )
                                        }}
                                      />
                                      <span className='text-sm'>
                                        {feature.name}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Matrice des permissions */}
              <Card>
                <CardHeader>
                  <CardTitle>Matrice des permissions</CardTitle>
                  <CardDescription>
                    Vue d'ensemble des permissions par rôle et fonctionnalité
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='overflow-x-auto'>
                    <table className='w-full border-collapse'>
                      <thead>
                        <tr>
                          <th className='border p-3 text-left'>
                            Fonctionnalité
                          </th>
                          {roles.map(role => (
                            <th
                              key={role.id}
                              className='border p-3 text-center'
                            >
                              <div className='flex items-center justify-center gap-2'>
                                <div
                                  className={`w-2 h-2 rounded-full bg-${role.color}-500`}
                                ></div>
                                {role.name}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {featuresList.map(feature => (
                          <tr key={feature.id} className='hover:bg-gray-50'>
                            <td className='border p-3 font-medium'>
                              {feature.name}
                            </td>
                            {roles.map(role => (
                              <td
                                key={role.id}
                                className='border p-3 text-center'
                              >
                                <div className='flex justify-center gap-1'>
                                  {(role.permissions as any)[feature.id]
                                    ?.view && (
                                    <Badge
                                      variant='outline'
                                      className='text-xs'
                                    >
                                      V
                                    </Badge>
                                  )}
                                  {(role.permissions as any)[feature.id]
                                    ?.create && (
                                    <Badge
                                      variant='outline'
                                      className='text-xs'
                                    >
                                      C
                                    </Badge>
                                  )}
                                  {(role.permissions as any)[feature.id]
                                    ?.edit && (
                                    <Badge
                                      variant='outline'
                                      className='text-xs'
                                    >
                                      E
                                    </Badge>
                                  )}
                                  {(role.permissions as any)[feature.id]
                                    ?.delete && (
                                    <Badge
                                      variant='outline'
                                      className='text-xs'
                                    >
                                      D
                                    </Badge>
                                  )}
                                </div>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className='mt-4 text-xs text-gray-600'>
                    <p>
                      Légende: V = Voir, C = Créer, E = Éditer, D = Supprimer
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'subscription-plans' && (
            <div className='space-y-6'>
              {/* En-tête Plans d'abonnement */}
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <CreditCard className='h-5 w-5' />
                    Gestion des plans d'abonnement
                  </CardTitle>
                  <CardDescription>
                    Configurez les plans, fonctionnalités et limites pour chaque
                    type d'abonnement
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
                    <div className='bg-green-50 p-4 rounded-lg'>
                      <div className='flex items-center gap-2 mb-2'>
                        <Users className='h-4 w-4 text-green-600' />
                        <span className='text-sm font-medium text-green-600'>
                          Total Utilisateurs
                        </span>
                      </div>
                      <span className='text-2xl font-bold text-green-700'>
                        {subscriptionPlans.reduce(
                          (sum, plan) => sum + plan.userCount,
                          0
                        )}
                      </span>
                    </div>
                    <div className='bg-blue-50 p-4 rounded-lg'>
                      <div className='flex items-center gap-2 mb-2'>
                        <CreditCard className='h-4 w-4 text-blue-600' />
                        <span className='text-sm font-medium text-blue-600'>
                          Plans Actifs
                        </span>
                      </div>
                      <span className='text-2xl font-bold text-blue-700'>
                        {subscriptionPlans.length}
                      </span>
                    </div>
                    <div className='bg-purple-50 p-4 rounded-lg'>
                      <div className='flex items-center gap-2 mb-2'>
                        <Crown className='h-4 w-4 text-purple-600' />
                        <span className='text-sm font-medium text-purple-600'>
                          Plan Premium
                        </span>
                      </div>
                      <span className='text-2xl font-bold text-purple-700'>
                        {subscriptionPlans
                          .filter(p => p.id !== 'gratuit')
                          .reduce((sum, plan) => sum + plan.userCount, 0)}
                      </span>
                    </div>
                    <div className='bg-yellow-50 p-4 rounded-lg'>
                      <div className='flex items-center gap-2 mb-2'>
                        <Star className='h-4 w-4 text-yellow-600' />
                        <span className='text-sm font-medium text-yellow-600'>
                          Revenus/mois
                        </span>
                      </div>
                      <span className='text-2xl font-bold text-yellow-700'>
                        {subscriptionPlans
                          .reduce((sum, plan) => {
                            const price =
                              parseFloat(plan.price.replace(/[^0-9]/g, '')) || 0
                            return sum + price * plan.userCount
                          }, 0)
                          .toLocaleString()}
                        €
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Liste des Plans */}
              <Card>
                <CardHeader>
                  <div className='flex items-center justify-between'>
                    <div>
                      <CardTitle className='flex items-center gap-2'>
                        <CreditCard className='h-4 w-4' />
                        Plans disponibles ({subscriptionPlans.length})
                      </CardTitle>
                      <CardDescription>
                        Configurez les fonctionnalités et limites par plan
                      </CardDescription>
                    </div>
                    <Button
                      onClick={() => setShowCreatePlan(true)}
                      className='flex items-center gap-2'
                    >
                      <Plus className='h-4 w-4' />
                      Nouveau plan
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                    {subscriptionPlans.map(plan => (
                      <div
                        key={plan.id}
                        className='border rounded-lg p-6 hover:shadow-md transition-shadow'
                      >
                        <div className='flex items-start justify-between mb-4'>
                          <div>
                            <div className='flex items-center gap-3 mb-2'>
                              <div
                                className={`p-2 rounded-lg bg-${plan.color}-100`}
                              >
                                {plan.id === 'gratuit' && (
                                  <Users
                                    className={`h-4 w-4 text-${plan.color}-600`}
                                  />
                                )}
                                {plan.id === 'pro' && (
                                  <Star
                                    className={`h-4 w-4 text-${plan.color}-600`}
                                  />
                                )}
                                {plan.id === 'business' && (
                                  <Crown
                                    className={`h-4 w-4 text-${plan.color}-600`}
                                  />
                                )}
                                {plan.id === 'enterprise' && (
                                  <Infinity
                                    className={`h-4 w-4 text-${plan.color}-600`}
                                  />
                                )}
                              </div>
                              <div>
                                <h3 className='text-lg font-semibold'>
                                  {plan.name}
                                </h3>
                                <p className='text-sm text-gray-600'>
                                  {plan.description}
                                </p>
                              </div>
                            </div>
                            <div className='flex items-baseline gap-2'>
                              <span className='text-2xl font-bold'>
                                {plan.price}
                              </span>
                              <Badge variant='outline'>
                                {plan.userCount} utilisateurs
                              </Badge>
                            </div>
                          </div>
                          <div className='flex items-center gap-2'>
                            <Button
                              variant='ghost'
                              size='sm'
                              onClick={() =>
                                setSelectedPlan(
                                  selectedPlan === plan.id ? null : plan.id
                                )
                              }
                            >
                              <Edit className='h-4 w-4' />
                            </Button>
                            {plan.id !== 'gratuit' && plan.userCount === 0 && (
                              <Button
                                variant='ghost'
                                size='sm'
                                onClick={() => deletePlan(plan.id)}
                              >
                                <Trash2 className='h-4 w-4' />
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Fonctionnalités incluses */}
                        <div className='mb-4'>
                          <h4 className='font-medium text-sm mb-2'>
                            Fonctionnalités incluses:
                          </h4>
                          <div className='flex flex-wrap gap-1'>
                            {plan.features.map(featureId => {
                              const feature = featuresList.find(
                                f => f.id === featureId
                              )
                              return (
                                <Badge
                                  key={featureId}
                                  variant='secondary'
                                  className='text-xs'
                                >
                                  {feature?.name}
                                </Badge>
                              )
                            })}
                          </div>
                        </div>

                        {/* Limites */}
                        <div className='mb-4'>
                          <h4 className='font-medium text-sm mb-2'>Limites:</h4>
                          <div className='grid grid-cols-2 gap-2 text-xs'>
                            <div>
                              Posts:{' '}
                              {plan.limits.posts === -1
                                ? 'Illimité'
                                : plan.limits.posts}
                            </div>
                            <div>
                              Stockage:{' '}
                              {plan.limits.storage === -1
                                ? 'Illimité'
                                : `${plan.limits.storage} MB`}
                            </div>
                            <div>
                              Utilisateurs:{' '}
                              {plan.limits.users === -1
                                ? 'Illimité'
                                : plan.limits.users}
                            </div>
                            <div>
                              Intégrations:{' '}
                              {plan.limits.integrations === -1
                                ? 'Illimitées'
                                : plan.limits.integrations}
                            </div>
                          </div>
                        </div>

                        {/* Configuration détaillée */}
                        {selectedPlan === plan.id && (
                          <div className='border-t pt-4 space-y-4'>
                            <div>
                              <label className='block text-sm font-medium mb-2'>
                                Fonctionnalités accessibles
                              </label>
                              <div className='grid grid-cols-2 gap-2'>
                                {featuresList.map(feature => (
                                  <div
                                    key={feature.id}
                                    className='flex items-center gap-2'
                                  >
                                    <Switch
                                      checked={plan.features.includes(
                                        feature.id
                                      )}
                                      onCheckedChange={checked => {
                                        const newFeatures = checked
                                          ? [...plan.features, feature.id]
                                          : plan.features.filter(
                                              f => f !== feature.id
                                            )
                                        updatePlanFeatures(plan.id, newFeatures)
                                      }}
                                    />
                                    <span className='text-sm'>
                                      {feature.name}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <Separator />

                            <div>
                              <label className='block text-sm font-medium mb-3'>
                                Limites et quotas
                              </label>
                              <div className='grid grid-cols-2 gap-4'>
                                <div>
                                  <label className='block text-xs font-medium mb-1'>
                                    Posts par mois
                                  </label>
                                  <Input
                                    type='number'
                                    value={
                                      plan.limits.posts === -1
                                        ? ''
                                        : plan.limits.posts
                                    }
                                    placeholder='Illimité'
                                    onChange={e => {
                                      const value =
                                        e.target.value === ''
                                          ? -1
                                          : parseInt(e.target.value)
                                      updatePlanLimits(plan.id, {
                                        posts: value,
                                      })
                                    }}
                                    className='h-8 text-xs'
                                  />
                                </div>
                                <div>
                                  <label className='block text-xs font-medium mb-1'>
                                    Stockage (MB)
                                  </label>
                                  <Input
                                    type='number'
                                    value={
                                      plan.limits.storage === -1
                                        ? ''
                                        : plan.limits.storage
                                    }
                                    placeholder='Illimité'
                                    onChange={e => {
                                      const value =
                                        e.target.value === ''
                                          ? -1
                                          : parseInt(e.target.value)
                                      updatePlanLimits(plan.id, {
                                        storage: value,
                                      })
                                    }}
                                    className='h-8 text-xs'
                                  />
                                </div>
                                <div>
                                  <label className='block text-xs font-medium mb-1'>
                                    Utilisateurs max
                                  </label>
                                  <Input
                                    type='number'
                                    value={
                                      plan.limits.users === -1
                                        ? ''
                                        : plan.limits.users
                                    }
                                    placeholder='Illimité'
                                    onChange={e => {
                                      const value =
                                        e.target.value === ''
                                          ? -1
                                          : parseInt(e.target.value)
                                      updatePlanLimits(plan.id, {
                                        users: value,
                                      })
                                    }}
                                    className='h-8 text-xs'
                                  />
                                </div>
                                <div>
                                  <label className='block text-xs font-medium mb-1'>
                                    Intégrations
                                  </label>
                                  <Input
                                    type='number'
                                    value={
                                      plan.limits.integrations === -1
                                        ? ''
                                        : plan.limits.integrations
                                    }
                                    placeholder='Illimitées'
                                    onChange={e => {
                                      const value =
                                        e.target.value === ''
                                          ? -1
                                          : parseInt(e.target.value)
                                      updatePlanLimits(plan.id, {
                                        integrations: value,
                                      })
                                    }}
                                    className='h-8 text-xs'
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Matrice des fonctionnalités par plan */}
              <Card>
                <CardHeader>
                  <CardTitle>Comparaison des plans</CardTitle>
                  <CardDescription>
                    Vue d'ensemble des fonctionnalités disponibles par plan
                    d'abonnement
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='overflow-x-auto'>
                    <table className='w-full border-collapse'>
                      <thead>
                        <tr>
                          <th className='border p-3 text-left'>
                            Fonctionnalité
                          </th>
                          {subscriptionPlans.map(plan => (
                            <th
                              key={plan.id}
                              className='border p-3 text-center'
                            >
                              <div className='flex flex-col items-center gap-2'>
                                <div
                                  className={`p-2 rounded-lg bg-${plan.color}-100`}
                                >
                                  {plan.id === 'gratuit' && (
                                    <Users
                                      className={`h-4 w-4 text-${plan.color}-600`}
                                    />
                                  )}
                                  {plan.id === 'pro' && (
                                    <Star
                                      className={`h-4 w-4 text-${plan.color}-600`}
                                    />
                                  )}
                                  {plan.id === 'business' && (
                                    <Crown
                                      className={`h-4 w-4 text-${plan.color}-600`}
                                    />
                                  )}
                                  {plan.id === 'enterprise' && (
                                    <Infinity
                                      className={`h-4 w-4 text-${plan.color}-600`}
                                    />
                                  )}
                                </div>
                                <div className='text-center'>
                                  <div className='font-medium'>{plan.name}</div>
                                  <div className='text-xs text-gray-500'>
                                    {plan.price}
                                  </div>
                                </div>
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {featuresList.map(feature => (
                          <tr key={feature.id} className='hover:bg-gray-50'>
                            <td className='border p-3'>
                              <div>
                                <div className='font-medium'>
                                  {feature.name}
                                </div>
                                <div className='text-xs text-gray-600'>
                                  {feature.description}
                                </div>
                              </div>
                            </td>
                            {subscriptionPlans.map(plan => (
                              <td
                                key={plan.id}
                                className='border p-3 text-center'
                              >
                                {plan.features.includes(feature.id) ? (
                                  <Check className='h-5 w-5 text-green-600 mx-auto' />
                                ) : (
                                  <X className='h-5 w-5 text-gray-400 mx-auto' />
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'monitoring' && (
            <Card>
              <CardHeader>
                <CardTitle>Monitoring et Surveillance</CardTitle>
                <CardDescription>
                  Configurez les paramètres de surveillance et d'alertes
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div className='grid gap-6'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>
                        Monitoring de temps de fonctionnement
                      </h4>
                      <p className='text-sm text-gray-600'>
                        Surveiller la disponibilité du système
                      </p>
                    </div>
                    <Switch
                      checked={monitoringSettings.uptimeMonitoring}
                      onCheckedChange={checked =>
                        setMonitoringSettings({
                          ...monitoringSettings,
                          uptimeMonitoring: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Métriques de performance</h4>
                      <p className='text-sm text-gray-600'>
                        Collecter les métriques de performance système
                      </p>
                    </div>
                    <Switch
                      checked={monitoringSettings.performanceMetrics}
                      onCheckedChange={checked =>
                        setMonitoringSettings({
                          ...monitoringSettings,
                          performanceMetrics: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Suivi des erreurs</h4>
                      <p className='text-sm text-gray-600'>
                        Tracker et analyser les erreurs automatiquement
                      </p>
                    </div>
                    <Switch
                      checked={monitoringSettings.errorTracking}
                      onCheckedChange={checked =>
                        setMonitoringSettings({
                          ...monitoringSettings,
                          errorTracking: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>
                        Suivi d'activité utilisateur
                      </h4>
                      <p className='text-sm text-gray-600'>
                        Analyser les comportements utilisateur (anonyme)
                      </p>
                    </div>
                    <Switch
                      checked={monitoringSettings.userActivityTracking}
                      onCheckedChange={checked =>
                        setMonitoringSettings({
                          ...monitoringSettings,
                          userActivityTracking: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>
                        Surveillance des ressources
                      </h4>
                      <p className='text-sm text-gray-600'>
                        Monitorer CPU, mémoire, disque
                      </p>
                    </div>
                    <Switch
                      checked={monitoringSettings.resourceUsageMonitoring}
                      onCheckedChange={checked =>
                        setMonitoringSettings({
                          ...monitoringSettings,
                          resourceUsageMonitoring: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Alertes activées</h4>
                      <p className='text-sm text-gray-600'>
                        Recevoir des alertes en cas de problème
                      </p>
                    </div>
                    <Switch
                      checked={monitoringSettings.alertsEnabled}
                      onCheckedChange={checked =>
                        setMonitoringSettings({
                          ...monitoringSettings,
                          alertsEnabled: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h4 className='font-medium'>Alertes par email</h4>
                      <p className='text-sm text-gray-600'>
                        Envoyer des alertes par email
                      </p>
                    </div>
                    <Switch
                      checked={monitoringSettings.emailAlerts}
                      onCheckedChange={checked =>
                        setMonitoringSettings({
                          ...monitoringSettings,
                          emailAlerts: checked,
                        })
                      }
                    />
                  </div>
                </div>
                <Separator />
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Seuil CPU (%)
                    </label>
                    <Input
                      value={monitoringSettings.alertThresholds.cpuUsage}
                      onChange={e =>
                        setMonitoringSettings({
                          ...monitoringSettings,
                          alertThresholds: {
                            ...monitoringSettings.alertThresholds,
                            cpuUsage: e.target.value,
                          },
                        })
                      }
                      placeholder='80'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Seuil Mémoire (%)
                    </label>
                    <Input
                      value={monitoringSettings.alertThresholds.memoryUsage}
                      onChange={e =>
                        setMonitoringSettings({
                          ...monitoringSettings,
                          alertThresholds: {
                            ...monitoringSettings.alertThresholds,
                            memoryUsage: e.target.value,
                          },
                        })
                      }
                      placeholder='85'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Seuil Disque (%)
                    </label>
                    <Input
                      value={monitoringSettings.alertThresholds.diskUsage}
                      onChange={e =>
                        setMonitoringSettings({
                          ...monitoringSettings,
                          alertThresholds: {
                            ...monitoringSettings.alertThresholds,
                            diskUsage: e.target.value,
                          },
                        })
                      }
                      placeholder='90'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Temps réponse max (ms)
                    </label>
                    <Input
                      value={monitoringSettings.alertThresholds.responseTime}
                      onChange={e =>
                        setMonitoringSettings({
                          ...monitoringSettings,
                          alertThresholds: {
                            ...monitoringSettings.alertThresholds,
                            responseTime: e.target.value,
                          },
                        })
                      }
                      placeholder='5000'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Taux d'erreur max (%)
                    </label>
                    <Input
                      value={monitoringSettings.alertThresholds.errorRate}
                      onChange={e =>
                        setMonitoringSettings({
                          ...monitoringSettings,
                          alertThresholds: {
                            ...monitoringSettings.alertThresholds,
                            errorRate: e.target.value,
                          },
                        })
                      }
                      placeholder='5'
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === 'advanced-security' && (
            <Card>
              <CardHeader>
                <CardTitle>Sécurité Avancée</CardTitle>
                <CardDescription>
                  Configuration avancée de la sécurité et des politiques d'accès
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-8'>
                <div>
                  <h4 className='font-medium mb-4'>
                    Politique de mot de passe
                  </h4>
                  <div className='grid gap-4'>
                    <div className='flex items-center justify-between'>
                      <span>Majuscules obligatoires</span>
                      <Switch
                        checked={
                          advancedSecuritySettings.passwordPolicy
                            .requireUppercase
                        }
                        onCheckedChange={checked =>
                          setAdvancedSecuritySettings({
                            ...advancedSecuritySettings,
                            passwordPolicy: {
                              ...advancedSecuritySettings.passwordPolicy,
                              requireUppercase: checked,
                            },
                          })
                        }
                      />
                    </div>
                    <div className='flex items-center justify-between'>
                      <span>Chiffres obligatoires</span>
                      <Switch
                        checked={
                          advancedSecuritySettings.passwordPolicy.requireNumbers
                        }
                        onCheckedChange={checked =>
                          setAdvancedSecuritySettings({
                            ...advancedSecuritySettings,
                            passwordPolicy: {
                              ...advancedSecuritySettings.passwordPolicy,
                              requireNumbers: checked,
                            },
                          })
                        }
                      />
                    </div>
                    <div className='flex items-center justify-between'>
                      <span>Symboles obligatoires</span>
                      <Switch
                        checked={
                          advancedSecuritySettings.passwordPolicy.requireSymbols
                        }
                        onCheckedChange={checked =>
                          setAdvancedSecuritySettings({
                            ...advancedSecuritySettings,
                            passwordPolicy: {
                              ...advancedSecuritySettings.passwordPolicy,
                              requireSymbols: checked,
                            },
                          })
                        }
                      />
                    </div>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                          Longueur minimale
                        </label>
                        <Input
                          value={
                            advancedSecuritySettings.passwordPolicy.minLength
                          }
                          onChange={e =>
                            setAdvancedSecuritySettings({
                              ...advancedSecuritySettings,
                              passwordPolicy: {
                                ...advancedSecuritySettings.passwordPolicy,
                                minLength: e.target.value,
                              },
                            })
                          }
                          placeholder='8'
                        />
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                          Historique (anciens mots de passe)
                        </label>
                        <Input
                          value={
                            advancedSecuritySettings.passwordPolicy
                              .passwordHistory
                          }
                          onChange={e =>
                            setAdvancedSecuritySettings({
                              ...advancedSecuritySettings,
                              passwordPolicy: {
                                ...advancedSecuritySettings.passwordPolicy,
                                passwordHistory: e.target.value,
                              },
                            })
                          }
                          placeholder='5'
                        />
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-gray-700 mb-2'>
                          Expiration (jours)
                        </label>
                        <Input
                          value={
                            advancedSecuritySettings.passwordPolicy
                              .expirationDays
                          }
                          onChange={e =>
                            setAdvancedSecuritySettings({
                              ...advancedSecuritySettings,
                              passwordPolicy: {
                                ...advancedSecuritySettings.passwordPolicy,
                                expirationDays: e.target.value,
                              },
                            })
                          }
                          placeholder='90'
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <Separator />
                <div>
                  <h4 className='font-medium mb-4'>Contrôle d'accès</h4>
                  <div className='grid gap-4'>
                    <div className='flex items-center justify-between'>
                      <div>
                        <span className='font-medium'>2FA obligatoire</span>
                        <p className='text-sm text-gray-600'>
                          Exiger l'authentification à deux facteurs pour tous
                          les utilisateurs
                        </p>
                      </div>
                      <Switch
                        checked={advancedSecuritySettings.twoFactorRequired}
                        onCheckedChange={checked =>
                          setAdvancedSecuritySettings({
                            ...advancedSecuritySettings,
                            twoFactorRequired: checked,
                          })
                        }
                      />
                    </div>
                    <div className='flex items-center justify-between'>
                      <div>
                        <span className='font-medium'>Restriction IP</span>
                        <p className='text-sm text-gray-600'>
                          Limiter l'accès à certaines adresses IP
                        </p>
                      </div>
                      <Switch
                        checked={
                          advancedSecuritySettings.accessControl.ipRestriction
                        }
                        onCheckedChange={checked =>
                          setAdvancedSecuritySettings({
                            ...advancedSecuritySettings,
                            accessControl: {
                              ...advancedSecuritySettings.accessControl,
                              ipRestriction: checked,
                            },
                          })
                        }
                      />
                    </div>
                    <div className='flex items-center justify-between'>
                      <div>
                        <span className='font-medium'>Géo-blocage</span>
                        <p className='text-sm text-gray-600'>
                          Bloquer l'accès depuis certains pays
                        </p>
                      </div>
                      <Switch
                        checked={
                          advancedSecuritySettings.accessControl.geoblocking
                        }
                        onCheckedChange={checked =>
                          setAdvancedSecuritySettings({
                            ...advancedSecuritySettings,
                            accessControl: {
                              ...advancedSecuritySettings.accessControl,
                              geoblocking: checked,
                            },
                          })
                        }
                      />
                    </div>
                    <div className='flex items-center justify-between'>
                      <div>
                        <span className='font-medium'>
                          Empreinte d'appareil
                        </span>
                        <p className='text-sm text-gray-600'>
                          Identifier les appareils pour détecter les anomalies
                        </p>
                      </div>
                      <Switch
                        checked={
                          advancedSecuritySettings.accessControl
                            .deviceFingerprinting
                        }
                        onCheckedChange={checked =>
                          setAdvancedSecuritySettings({
                            ...advancedSecuritySettings,
                            accessControl: {
                              ...advancedSecuritySettings.accessControl,
                              deviceFingerprinting: checked,
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
                <Separator />
                <div>
                  <h4 className='font-medium mb-4'>Gestion des sessions</h4>
                  <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Sessions max par utilisateur
                      </label>
                      <Input
                        value={
                          advancedSecuritySettings.sessionManagement.maxSessions
                        }
                        onChange={e =>
                          setAdvancedSecuritySettings({
                            ...advancedSecuritySettings,
                            sessionManagement: {
                              ...advancedSecuritySettings.sessionManagement,
                              maxSessions: e.target.value,
                            },
                          })
                        }
                        placeholder='3'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Timeout inactivité (min)
                      </label>
                      <Input
                        value={
                          advancedSecuritySettings.sessionManagement
                            .inactivityTimeout
                        }
                        onChange={e =>
                          setAdvancedSecuritySettings({
                            ...advancedSecuritySettings,
                            sessionManagement: {
                              ...advancedSecuritySettings.sessionManagement,
                              inactivityTimeout: e.target.value,
                            },
                          })
                        }
                        placeholder='30'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        "Se souvenir de moi" (jours)
                      </label>
                      <Input
                        value={
                          advancedSecuritySettings.sessionManagement
                            .rememberMeMaxDays
                        }
                        onChange={e =>
                          setAdvancedSecuritySettings({
                            ...advancedSecuritySettings,
                            sessionManagement: {
                              ...advancedSecuritySettings.sessionManagement,
                              rememberMeMaxDays: e.target.value,
                            },
                          })
                        }
                        placeholder='30'
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === 'subscription-management' && (
            <div className='space-y-6'>
              <div className='border-b pb-4'>
                <h2 className='text-xl font-semibold flex items-center gap-2'>
                  <CreditCard className='h-5 w-5' />
                  {t('subscriptionSettings.title') || "Gestion de l'abonnement"}
                </h2>
                <p className='text-gray-600 mt-1'>
                  {t('subscriptionSettings.description') ||
                    "Modifiez votre abonnement, consultez l'historique de facturation et gérez votre plan."}
                </p>
              </div>
              <SubscriptionManagement />
            </div>
          )}

          {activeSection === 'translations' && <TranslationManagement />}

          {activeSection === 'appearance' && (
            <Card>
              <CardHeader>
                <CardTitle>Apparence</CardTitle>
                <CardDescription>
                  Personnalisez l'apparence de votre interface
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    Thème
                  </label>
                  <Select
                    value={generalSettings.theme}
                    onValueChange={value =>
                      setGeneralSettings({ ...generalSettings, theme: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='light'>Thème clair</SelectItem>
                      <SelectItem value='dark'>Thème sombre</SelectItem>
                      <SelectItem value='system'>Suivre le système</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    Densité de l'interface
                  </label>
                  <Select value='normal' onValueChange={() => {}}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='compact'>Compacte</SelectItem>
                      <SelectItem value='normal'>Normale</SelectItem>
                      <SelectItem value='comfortable'>Confortable</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    Couleur d'accent
                  </label>
                  <div className='flex gap-3'>
                    {['blue', 'green', 'purple', 'orange', 'red'].map(color => (
                      <button
                        key={color}
                        title={`Couleur ${color}`}
                        aria-label={`Sélectionner la couleur ${color}`}
                        className={`w-8 h-8 rounded-full border-2 border-gray-300 hover:border-gray-400 bg-${color}-500`}
                      />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Modale création de rôle */}
      {showCreateRole && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <Card className='w-full max-w-lg'>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <CardTitle>Créer un nouveau rôle</CardTitle>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => setShowCreateRole(false)}
                >
                  <X className='h-4 w-4' />
                </Button>
              </div>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <label className='block text-sm font-medium mb-2'>
                  Nom du rôle
                </label>
                <Input placeholder='Ex: Modérateur' />
              </div>
              <div>
                <label className='block text-sm font-medium mb-2'>
                  Description
                </label>
                <Textarea
                  placeholder='Décrivez les responsabilités de ce rôle...'
                  rows={3}
                />
              </div>
              <div>
                <label className='block text-sm font-medium mb-2'>
                  Couleur
                </label>
                <div className='flex gap-2'>
                  {['red', 'blue', 'green', 'yellow', 'purple', 'pink'].map(
                    color => (
                      <button
                        key={color}
                        title={`Sélectionner la couleur ${color}`}
                        aria-label={`Sélectionner la couleur ${color}`}
                        className={`w-8 h-8 rounded-full border-2 border-gray-300 hover:border-gray-400 bg-${color}-500`}
                      />
                    )
                  )}
                </div>
              </div>
              <div className='flex justify-end gap-2 pt-4'>
                <Button
                  variant='outline'
                  onClick={() => setShowCreateRole(false)}
                >
                  Annuler
                </Button>
                <Button onClick={() => setShowCreateRole(false)}>
                  Créer le rôle
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modale création de groupe */}
      {showCreateGroup && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <Card className='w-full max-w-lg'>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <CardTitle>Créer un nouveau groupe</CardTitle>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => setShowCreateGroup(false)}
                >
                  <X className='h-4 w-4' />
                </Button>
              </div>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <label className='block text-sm font-medium mb-2'>
                  Nom du groupe
                </label>
                <Input placeholder='Ex: Équipe Support' />
              </div>
              <div>
                <label className='block text-sm font-medium mb-2'>
                  Description
                </label>
                <Textarea
                  placeholder="Décrivez ce groupe d'utilisateurs..."
                  rows={3}
                />
              </div>
              <div>
                <label className='block text-sm font-medium mb-2'>
                  Rôle par défaut
                </label>
                <Select value='viewer'>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map(role => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className='flex justify-end gap-2 pt-4'>
                <Button
                  variant='outline'
                  onClick={() => setShowCreateGroup(false)}
                >
                  Annuler
                </Button>
                <Button onClick={() => setShowCreateGroup(false)}>
                  Créer le groupe
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modale création de plan d'abonnement */}
      {showCreatePlan && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <Card className='w-full max-w-2xl max-h-[90vh] overflow-y-auto'>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <CardTitle>Créer un nouveau plan d'abonnement</CardTitle>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => setShowCreatePlan(false)}
                >
                  <X className='h-4 w-4' />
                </Button>
              </div>
            </CardHeader>
            <CardContent className='space-y-6'>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium mb-2'>
                    Nom du plan
                  </label>
                  <Input placeholder='Ex: Premium Plus' />
                </div>
                <div>
                  <label className='block text-sm font-medium mb-2'>Prix</label>
                  <Input placeholder='Ex: 49€/mois' />
                </div>
              </div>

              <div>
                <label className='block text-sm font-medium mb-2'>
                  Description
                </label>
                <Textarea
                  placeholder='Décrivez les avantages de ce plan...'
                  rows={2}
                />
              </div>

              <div>
                <label className='block text-sm font-medium mb-2'>
                  Couleur du plan
                </label>
                <div className='flex gap-2'>
                  {['blue', 'purple', 'green', 'orange', 'red', 'pink'].map(
                    color => (
                      <button
                        key={color}
                        title={`Sélectionner la couleur ${color}`}
                        aria-label={`Sélectionner la couleur ${color}`}
                        className={`w-8 h-8 rounded-full border-2 border-gray-300 hover:border-gray-400 bg-${color}-500`}
                      />
                    )
                  )}
                </div>
              </div>

              <Separator />

              <div>
                <label className='block text-sm font-medium mb-3'>
                  Fonctionnalités incluses
                </label>
                <div className='grid grid-cols-2 gap-3'>
                  {featuresList.map(feature => (
                    <div key={feature.id} className='flex items-center gap-2'>
                      <Switch />
                      <div>
                        <div className='text-sm font-medium'>
                          {feature.name}
                        </div>
                        <div className='text-xs text-gray-600'>
                          {feature.description}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div>
                <label className='block text-sm font-medium mb-3'>
                  Limites et quotas
                </label>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-xs font-medium mb-1'>
                      Posts par mois
                    </label>
                    <Input
                      type='number'
                      placeholder='Ex: 100 (vide = illimité)'
                    />
                  </div>
                  <div>
                    <label className='block text-xs font-medium mb-1'>
                      Stockage (MB)
                    </label>
                    <Input
                      type='number'
                      placeholder='Ex: 5000 (vide = illimité)'
                    />
                  </div>
                  <div>
                    <label className='block text-xs font-medium mb-1'>
                      Utilisateurs maximum
                    </label>
                    <Input
                      type='number'
                      placeholder='Ex: 10 (vide = illimité)'
                    />
                  </div>
                  <div>
                    <label className='block text-xs font-medium mb-1'>
                      Intégrations
                    </label>
                    <Input
                      type='number'
                      placeholder='Ex: 20 (vide = illimitées)'
                    />
                  </div>
                  <div>
                    <label className='block text-xs font-medium mb-1'>
                      Modèles
                    </label>
                    <Input
                      type='number'
                      placeholder='Ex: 50 (vide = illimités)'
                    />
                  </div>
                  <div>
                    <label className='block text-xs font-medium mb-1'>
                      Support
                    </label>
                    <Select value='email'>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='community'>Communauté</SelectItem>
                        <SelectItem value='email'>Email</SelectItem>
                        <SelectItem value='priority'>Prioritaire</SelectItem>
                        <SelectItem value='dedicated'>Dédié</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className='flex justify-end gap-2 pt-4'>
                <Button
                  variant='outline'
                  onClick={() => setShowCreatePlan(false)}
                >
                  Annuler
                </Button>
                <Button onClick={() => setShowCreatePlan(false)}>
                  Créer le plan
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <SettingsContent />
    </Suspense>
  )
}
