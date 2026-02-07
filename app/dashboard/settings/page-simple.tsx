'use client'

import { useState } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import {
  Settings,
  Palette,
  Bell,
  Shield,
  Eye,
  Sun,
  Moon,
  Monitor,
  Smartphone,
  Mail,
  Save,
  RotateCcw,
  Loader2,
  CheckCircle,
} from 'lucide-react'

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('appearance')
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [saving, setSaving] = useState(false)

  // Paramètres locaux simplifiés
  const [appearanceSettings, setAppearanceSettings] = useState({
    theme: 'system',
    language: 'fr',
    timezone: 'Europe/Paris',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
  })

  const [notificationSettings, setNotificationSettings] = useState({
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
  })

  const [privacySettings, setPrivacySettings] = useState({
    profileVisibility: 'public',
    showEmail: false,
    showPhone: false,
    showLocation: false,
    allowSearchEngineIndexing: true,
    dataProcessingConsent: true,
  })

  const [securitySettings, setSecuritySettings] = useState({
    twoFactorEnabled: false,
    loginNotifications: true,
    sessionTimeout: 60,
    apiAccess: false,
  })

  const sections = [
    { id: 'appearance', label: 'Apparence', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Confidentialité', icon: Eye },
    { id: 'security', label: 'Sécurité', icon: Shield },
  ]

  const handleSave = async () => {
    setSaving(true)
    // Simulation sauvegarde
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Sauvegarder dans localStorage pour la démo
    localStorage.setItem(
      'appearanceSettings',
      JSON.stringify(appearanceSettings)
    )
    localStorage.setItem(
      'notificationSettings',
      JSON.stringify(notificationSettings)
    )
    localStorage.setItem('privacySettings', JSON.stringify(privacySettings))
    localStorage.setItem('securitySettings', JSON.stringify(securitySettings))

    setSaving(false)
    setShowSuccessMessage(true)
    setTimeout(() => setShowSuccessMessage(false), 3000)
  }

  const handleReset = async () => {
    if (
      window.confirm(
        'Êtes-vous sûr de vouloir réinitialiser tous les paramètres ?'
      )
    ) {
      // Réinitialiser aux valeurs par défaut
      setAppearanceSettings({
        theme: 'system',
        language: 'fr',
        timezone: 'Europe/Paris',
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '24h',
      })
      // Etc. pour les autres sections...
      localStorage.removeItem('appearanceSettings')
      localStorage.removeItem('notificationSettings')
      localStorage.removeItem('privacySettings')
      localStorage.removeItem('securitySettings')
    }
  }

  return (
    <div className='space-y-8 p-6'>
      {/* En-tête */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight text-gray-900'>
            Paramètres
          </h1>
          <p className='text-gray-500 mt-1'>
            Configurez vos préférences et paramètres de l'application
          </p>
        </div>
        <div className='flex gap-2'>
          <Button onClick={handleReset} variant='outline'>
            <RotateCcw className='h-4 w-4 mr-2' />
            Réinitialiser
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <Loader2 className='h-4 w-4 mr-2 animate-spin' />
            ) : (
              <Save className='h-4 w-4 mr-2' />
            )}
            Sauvegarder
          </Button>
        </div>
      </div>

      {/* Message de succès */}
      {showSuccessMessage && (
        <div className='flex items-center gap-2 p-4 bg-green-50 text-green-800 rounded-lg border border-green-200'>
          <CheckCircle className='h-5 w-5' />
          Paramètres sauvegardés avec succès !
        </div>
      )}

      <div className='grid grid-cols-1 lg:grid-cols-4 gap-8'>
        {/* Navigation latérale */}
        <div className='lg:col-span-1'>
          <div className='space-y-1'>
            {sections.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-left rounded-md transition-colors ${
                  activeSection === id
                    ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className='h-4 w-4' />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Contenu des paramètres */}
        <div className='lg:col-span-3 space-y-6'>
          {/* Section Apparence */}
          {activeSection === 'appearance' && (
            <div className='space-y-6'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Palette className='h-5 w-5' />
                    Apparence
                  </CardTitle>
                  <CardDescription>
                    Personnalisez l'apparence de l'application
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-6'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Thème
                    </label>
                    <Select
                      value={appearanceSettings.theme}
                      onValueChange={(value: string) =>
                        setAppearanceSettings(prev => ({
                          ...prev,
                          theme: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='light'>
                          <div className='flex items-center gap-2'>
                            <Sun className='h-4 w-4' />
                            Clair
                          </div>
                        </SelectItem>
                        <SelectItem value='dark'>
                          <div className='flex items-center gap-2'>
                            <Moon className='h-4 w-4' />
                            Sombre
                          </div>
                        </SelectItem>
                        <SelectItem value='system'>
                          <div className='flex items-center gap-2'>
                            <Monitor className='h-4 w-4' />
                            Système
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Langue
                    </label>
                    <Select
                      value={appearanceSettings.language}
                      onValueChange={(value: string) =>
                        setAppearanceSettings(prev => ({
                          ...prev,
                          language: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='fr'>Français</SelectItem>
                        <SelectItem value='en'>English</SelectItem>
                        <SelectItem value='es'>Español</SelectItem>
                        <SelectItem value='de'>Deutsch</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Fuseau horaire
                    </label>
                    <Select
                      value={appearanceSettings.timezone}
                      onValueChange={(value: string) =>
                        setAppearanceSettings(prev => ({
                          ...prev,
                          timezone: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='Europe/Paris'>
                          Paris (UTC+1)
                        </SelectItem>
                        <SelectItem value='Europe/London'>
                          Londres (UTC+0)
                        </SelectItem>
                        <SelectItem value='America/New_York'>
                          New York (UTC-5)
                        </SelectItem>
                        <SelectItem value='America/Los_Angeles'>
                          Los Angeles (UTC-8)
                        </SelectItem>
                        <SelectItem value='Asia/Tokyo'>
                          Tokyo (UTC+9)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Format de date
                      </label>
                      <Select
                        value={appearanceSettings.dateFormat}
                        onValueChange={(value: string) =>
                          setAppearanceSettings(prev => ({
                            ...prev,
                            dateFormat: value,
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='DD/MM/YYYY'>DD/MM/YYYY</SelectItem>
                          <SelectItem value='MM/DD/YYYY'>MM/DD/YYYY</SelectItem>
                          <SelectItem value='YYYY-MM-DD'>YYYY-MM-DD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Format d'heure
                      </label>
                      <Select
                        value={appearanceSettings.timeFormat}
                        onValueChange={(value: string) =>
                          setAppearanceSettings(prev => ({
                            ...prev,
                            timeFormat: value,
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='24h'>24 heures</SelectItem>
                          <SelectItem value='12h'>12 heures</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Section Notifications */}
          {activeSection === 'notifications' && (
            <div className='space-y-6'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Mail className='h-5 w-5' />
                    Notifications par email
                  </CardTitle>
                  <CardDescription>
                    Configurez les notifications que vous souhaitez recevoir par
                    email
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  {[
                    {
                      key: 'newPosts',
                      label: 'Nouveaux posts',
                      description:
                        'Notification lors de la création de nouveaux posts',
                    },
                    {
                      key: 'comments',
                      label: 'Commentaires',
                      description: 'Notification lors de nouveaux commentaires',
                    },
                    {
                      key: 'mentions',
                      label: 'Mentions',
                      description: 'Notification quand vous êtes mentionné',
                    },
                    {
                      key: 'marketing',
                      label: 'Marketing',
                      description: 'Emails promotionnels et newsletters',
                    },
                    {
                      key: 'security',
                      label: 'Sécurité',
                      description: 'Alertes de sécurité importantes',
                    },
                  ].map(({ key, label, description }) => (
                    <div
                      key={key}
                      className='flex items-center justify-between'
                    >
                      <div className='space-y-0.5'>
                        <div className='font-medium'>{label}</div>
                        <div className='text-sm text-gray-500'>
                          {description}
                        </div>
                      </div>
                      <Switch
                        checked={(notificationSettings.email as any)[key]}
                        onCheckedChange={(checked: boolean) =>
                          setNotificationSettings(prev => ({
                            ...prev,
                            email: { ...prev.email, [key]: checked },
                          }))
                        }
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Smartphone className='h-5 w-5' />
                    Notifications push
                  </CardTitle>
                  <CardDescription>
                    Notifications sur votre appareil mobile
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  {[
                    { key: 'newPosts', label: 'Nouveaux posts' },
                    { key: 'comments', label: 'Commentaires' },
                    { key: 'mentions', label: 'Mentions' },
                    { key: 'reminders', label: 'Rappels' },
                  ].map(({ key, label }) => (
                    <div
                      key={key}
                      className='flex items-center justify-between'
                    >
                      <div className='font-medium'>{label}</div>
                      <Switch
                        checked={(notificationSettings.push as any)[key]}
                        onCheckedChange={(checked: boolean) =>
                          setNotificationSettings(prev => ({
                            ...prev,
                            push: { ...prev.push, [key]: checked },
                          }))
                        }
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Bell className='h-5 w-5' />
                    Notifications dans l'app
                  </CardTitle>
                  <CardDescription>
                    Notifications affichées dans l'interface
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  {[
                    { key: 'newPosts', label: 'Nouveaux posts' },
                    { key: 'comments', label: 'Commentaires' },
                    { key: 'mentions', label: 'Mentions' },
                    { key: 'system', label: 'Messages système' },
                  ].map(({ key, label }) => (
                    <div
                      key={key}
                      className='flex items-center justify-between'
                    >
                      <div className='font-medium'>{label}</div>
                      <Switch
                        checked={(notificationSettings.inApp as any)[key]}
                        onCheckedChange={(checked: boolean) =>
                          setNotificationSettings(prev => ({
                            ...prev,
                            inApp: { ...prev.inApp, [key]: checked },
                          }))
                        }
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Section Confidentialité */}
          {activeSection === 'privacy' && (
            <div className='space-y-6'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Eye className='h-5 w-5' />
                    Confidentialité du profil
                  </CardTitle>
                  <CardDescription>
                    Contrôlez qui peut voir vos informations
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-6'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Visibilité du profil
                    </label>
                    <Select
                      value={privacySettings.profileVisibility}
                      onValueChange={(value: string) =>
                        setPrivacySettings(prev => ({
                          ...prev,
                          profileVisibility: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='public'>
                          Public - Visible par tous
                        </SelectItem>
                        <SelectItem value='private'>
                          Privé - Visible uniquement par vous
                        </SelectItem>
                        <SelectItem value='contacts'>
                          Contacts - Visible par vos contacts
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  <div className='space-y-4'>
                    <h4 className='font-medium'>Informations visibles</h4>
                    {[
                      { key: 'showEmail', label: 'Adresse email' },
                      { key: 'showPhone', label: 'Numéro de téléphone' },
                      { key: 'showLocation', label: 'Localisation' },
                    ].map(({ key, label }) => (
                      <div
                        key={key}
                        className='flex items-center justify-between'
                      >
                        <div className='font-medium'>{label}</div>
                        <Switch
                          checked={(privacySettings as any)[key]}
                          onCheckedChange={(checked: boolean) =>
                            setPrivacySettings(prev => ({
                              ...prev,
                              [key]: checked,
                            }))
                          }
                        />
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className='space-y-4'>
                    <div className='flex items-center justify-between'>
                      <div className='space-y-0.5'>
                        <div className='font-medium'>
                          Indexation par les moteurs de recherche
                        </div>
                        <div className='text-sm text-gray-500'>
                          Permettre aux moteurs de recherche d'indexer votre
                          profil
                        </div>
                      </div>
                      <Switch
                        checked={privacySettings.allowSearchEngineIndexing}
                        onCheckedChange={(checked: boolean) =>
                          setPrivacySettings(prev => ({
                            ...prev,
                            allowSearchEngineIndexing: checked,
                          }))
                        }
                      />
                    </div>

                    <div className='flex items-center justify-between'>
                      <div className='space-y-0.5'>
                        <div className='font-medium'>
                          Traitement des données
                        </div>
                        <div className='text-sm text-gray-500'>
                          Consentement au traitement de vos données personnelles
                        </div>
                      </div>
                      <Switch
                        checked={privacySettings.dataProcessingConsent}
                        onCheckedChange={(checked: boolean) =>
                          setPrivacySettings(prev => ({
                            ...prev,
                            dataProcessingConsent: checked,
                          }))
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Section Sécurité */}
          {activeSection === 'security' && (
            <div className='space-y-6'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Shield className='h-5 w-5' />
                    Paramètres de sécurité
                  </CardTitle>
                  <CardDescription>
                    Configurez la sécurité de votre compte
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-6'>
                  <div className='flex items-center justify-between'>
                    <div className='space-y-0.5'>
                      <div className='font-medium'>
                        Authentification à deux facteurs
                      </div>
                      <div className='text-sm text-gray-500'>
                        Sécurisez votre compte avec une authentification à deux
                        facteurs
                      </div>
                    </div>
                    <Switch
                      checked={securitySettings.twoFactorEnabled}
                      onCheckedChange={(checked: boolean) =>
                        setSecuritySettings(prev => ({
                          ...prev,
                          twoFactorEnabled: checked,
                        }))
                      }
                    />
                  </div>

                  <div className='flex items-center justify-between'>
                    <div className='space-y-0.5'>
                      <div className='font-medium'>
                        Notifications de connexion
                      </div>
                      <div className='text-sm text-gray-500'>
                        Recevoir une notification lors des nouvelles connexions
                      </div>
                    </div>
                    <Switch
                      checked={securitySettings.loginNotifications}
                      onCheckedChange={(checked: boolean) =>
                        setSecuritySettings(prev => ({
                          ...prev,
                          loginNotifications: checked,
                        }))
                      }
                    />
                  </div>

                  <div className='flex items-center justify-between'>
                    <div className='space-y-0.5'>
                      <div className='font-medium'>Accès API</div>
                      <div className='text-sm text-gray-500'>
                        Permettre l'accès à vos données via API
                      </div>
                    </div>
                    <Switch
                      checked={securitySettings.apiAccess}
                      onCheckedChange={(checked: boolean) =>
                        setSecuritySettings(prev => ({
                          ...prev,
                          apiAccess: checked,
                        }))
                      }
                    />
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Délai d'expiration de session (minutes)
                    </label>
                    <Select
                      value={securitySettings.sessionTimeout.toString()}
                      onValueChange={(value: string) =>
                        setSecuritySettings(prev => ({
                          ...prev,
                          sessionTimeout: parseInt(value),
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='15'>15 minutes</SelectItem>
                        <SelectItem value='30'>30 minutes</SelectItem>
                        <SelectItem value='60'>1 heure</SelectItem>
                        <SelectItem value='120'>2 heures</SelectItem>
                        <SelectItem value='480'>8 heures</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
