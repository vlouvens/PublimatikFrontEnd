'use client'

import { useState } from 'react'
import { ProfileSettingsNavigation } from '@/components/dashboard/page-navigation'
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

  // État local simplifié pour chaque section
  const [appearance, setAppearance] = useState({
    theme: 'system',
    language: 'fr',
    timezone: 'Europe/Paris',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
  })

  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    inAppNotifications: true,
    marketing: false,
    posts: true,
    comments: true,
    analytics: false,
    emailMarketing: false,
  })

  const [privacy, setPrivacy] = useState({
    profileVisibility: 'public',
    showEmail: false,
    showPhone: false,
    allowDirectMessages: true,
  })

  const [security, setSecurity] = useState({
    twoFactorEnabled: false,
    sessionTimeout: 30,
    emailBackup: true,
  })

  const sections = [
    { id: 'appearance', label: 'Apparence', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Confidentialité', icon: Eye },
    { id: 'security', label: 'Sécurité', icon: Shield },
  ]

  const handleSave = async () => {
    setSaving(true)
    // Simulation d'une sauvegarde
    await new Promise(resolve => setTimeout(resolve, 2000))
    setSaving(false)
    setShowSuccessMessage(true)
    setTimeout(() => setShowSuccessMessage(false), 3000)
  }

  const handleReset = () => {
    // Reset to default values
    setAppearance({
      theme: 'system',
      language: 'fr',
      timezone: 'Europe/Paris',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h',
    })
    setNotifications({
      emailNotifications: true,
      pushNotifications: true,
      inAppNotifications: true,
      marketing: false,
      posts: true,
      comments: true,
      analytics: false,
      emailMarketing: false,
    })
    setPrivacy({
      profileVisibility: 'public',
      showEmail: false,
      showPhone: false,
      allowDirectMessages: true,
    })
    setSecurity({
      twoFactorEnabled: false,
      sessionTimeout: 30,
      emailBackup: true,
    })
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
            Personnalisez votre expérience et gérez vos préférences
          </p>
        </div>

        {/* Message de succès */}
        {showSuccessMessage && (
          <div className='flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-lg border border-green-200'>
            <CheckCircle className='h-4 w-4' />
            <span className='text-sm font-medium'>
              Paramètres sauvegardés avec succès !
            </span>
          </div>
        )}
      </div>

      <div className='flex gap-8'>
        {/* Navigation des sections */}
        <div className='w-64 space-y-2'>
          {sections.map(section => {
            const Icon = section.icon
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                  activeSection === section.id
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className='h-5 w-5' />
                {section.label}
              </button>
            )
          })}
        </div>

        {/* Contenu des sections */}
        <div className='flex-1'>
          {/* Section Apparence */}
          {activeSection === 'appearance' && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Palette className='h-5 w-5' />
                  Apparence
                </CardTitle>
                <CardDescription>
                  Personnalisez l'apparence de votre interface utilisateur
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                {/* Thème */}
                <div className='space-y-2'>
                  <label className='text-sm font-medium'>Thème</label>
                  <Select
                    value={appearance.theme}
                    onValueChange={(value: string) =>
                      setAppearance({ ...appearance, theme: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem
                        value='light'
                        className='flex items-center gap-2'
                      >
                        <Sun className='h-4 w-4' /> Clair
                      </SelectItem>
                      <SelectItem
                        value='dark'
                        className='flex items-center gap-2'
                      >
                        <Moon className='h-4 w-4' /> Sombre
                      </SelectItem>
                      <SelectItem
                        value='system'
                        className='flex items-center gap-2'
                      >
                        <Monitor className='h-4 w-4' /> Système
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                {/* Langue */}
                <div className='space-y-2'>
                  <label className='text-sm font-medium'>Langue</label>
                  <Select
                    value={appearance.language}
                    onValueChange={(value: string) =>
                      setAppearance({ ...appearance, language: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='fr'>🇫🇷 Français</SelectItem>
                      <SelectItem value='en'>🇬🇧 English</SelectItem>
                      <SelectItem value='es'>🇪🇸 Español</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Fuseau horaire */}
                <div className='space-y-2'>
                  <label className='text-sm font-medium'>Fuseau horaire</label>
                  <Select
                    value={appearance.timezone}
                    onValueChange={(value: string) =>
                      setAppearance({ ...appearance, timezone: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='Europe/Paris'>
                        Europe/Paris (GMT+1)
                      </SelectItem>
                      <SelectItem value='Europe/London'>
                        Europe/London (GMT+0)
                      </SelectItem>
                      <SelectItem value='America/New_York'>
                        America/New_York (GMT-5)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Section Notifications */}
          {activeSection === 'notifications' && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Bell className='h-5 w-5' />
                  Notifications
                </CardTitle>
                <CardDescription>
                  Gérez vos préférences de notifications
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div className='space-y-4'>
                  <div className='flex items-center justify-between'>
                    <div className='space-y-1'>
                      <p className='font-medium'>Notifications par email</p>
                      <p className='text-sm text-gray-500'>
                        Recevez des emails pour les activités importantes
                      </p>
                    </div>
                    <Switch
                      checked={notifications.emailNotifications}
                      onCheckedChange={(checked: boolean) =>
                        setNotifications({
                          ...notifications,
                          emailNotifications: checked,
                        })
                      }
                    />
                  </div>

                  <div className='flex items-center justify-between'>
                    <div className='space-y-1'>
                      <p className='font-medium'>Notifications push</p>
                      <p className='text-sm text-gray-500'>
                        Notifications sur votre appareil
                      </p>
                    </div>
                    <Switch
                      checked={notifications.pushNotifications}
                      onCheckedChange={(checked: boolean) =>
                        setNotifications({
                          ...notifications,
                          pushNotifications: checked,
                        })
                      }
                    />
                  </div>

                  <div className='flex items-center justify-between'>
                    <div className='space-y-1'>
                      <p className='font-medium'>
                        Notifications dans l'application
                      </p>
                      <p className='text-sm text-gray-500'>
                        Notifications visibles dans l'interface
                      </p>
                    </div>
                    <Switch
                      checked={notifications.inAppNotifications}
                      onCheckedChange={(checked: boolean) =>
                        setNotifications({
                          ...notifications,
                          inAppNotifications: checked,
                        })
                      }
                    />
                  </div>

                  <Separator />

                  <div className='flex items-center justify-between'>
                    <div className='space-y-1'>
                      <p className='font-medium'>Emails marketing</p>
                      <p className='text-sm text-gray-500'>
                        Newsletters et offres promotionnelles
                      </p>
                    </div>
                    <Switch
                      checked={notifications.emailMarketing}
                      onCheckedChange={(checked: boolean) =>
                        setNotifications({
                          ...notifications,
                          emailMarketing: checked,
                        })
                      }
                    />
                  </div>

                  <div className='flex items-center justify-between'>
                    <div className='space-y-1'>
                      <p className='font-medium'>Nouveaux posts</p>
                      <p className='text-sm text-gray-500'>
                        Notifications pour les nouveaux contenus
                      </p>
                    </div>
                    <Switch
                      checked={notifications.posts}
                      onCheckedChange={(checked: boolean) =>
                        setNotifications({ ...notifications, posts: checked })
                      }
                    />
                  </div>

                  <div className='flex items-center justify-between'>
                    <div className='space-y-1'>
                      <p className='font-medium'>Commentaires</p>
                      <p className='text-sm text-gray-500'>
                        Notifications pour les commentaires sur vos posts
                      </p>
                    </div>
                    <Switch
                      checked={notifications.comments}
                      onCheckedChange={(checked: boolean) =>
                        setNotifications({
                          ...notifications,
                          comments: checked,
                        })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Section Confidentialité */}
          {activeSection === 'privacy' && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Eye className='h-5 w-5' />
                  Confidentialité
                </CardTitle>
                <CardDescription>
                  Contrôlez la visibilité de vos informations personnelles
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div className='space-y-2'>
                  <label className='text-sm font-medium'>
                    Visibilité du profil
                  </label>
                  <Select
                    value={privacy.profileVisibility}
                    onValueChange={(value: string) =>
                      setPrivacy({ ...privacy, profileVisibility: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='public'>🌍 Public</SelectItem>
                      <SelectItem value='private'>🔒 Privé</SelectItem>
                      <SelectItem value='friends'>
                        👥 Amis uniquement
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className='space-y-4'>
                  <div className='flex items-center justify-between'>
                    <div className='space-y-1'>
                      <p className='font-medium'>Afficher l'email</p>
                      <p className='text-sm text-gray-500'>
                        Votre email sera visible sur votre profil
                      </p>
                    </div>
                    <Switch
                      checked={privacy.showEmail}
                      onCheckedChange={(checked: boolean) =>
                        setPrivacy({ ...privacy, showEmail: checked })
                      }
                    />
                  </div>

                  <div className='flex items-center justify-between'>
                    <div className='space-y-1'>
                      <p className='font-medium'>Afficher le téléphone</p>
                      <p className='text-sm text-gray-500'>
                        Votre numéro de téléphone sera visible sur votre profil
                      </p>
                    </div>
                    <Switch
                      checked={privacy.showPhone}
                      onCheckedChange={(checked: boolean) =>
                        setPrivacy({ ...privacy, showPhone: checked })
                      }
                    />
                  </div>

                  <div className='flex items-center justify-between'>
                    <div className='space-y-1'>
                      <p className='font-medium'>Messages directs</p>
                      <p className='text-sm text-gray-500'>
                        Autoriser les autres utilisateurs à vous envoyer des
                        messages
                      </p>
                    </div>
                    <Switch
                      checked={privacy.allowDirectMessages}
                      onCheckedChange={(checked: boolean) =>
                        setPrivacy({ ...privacy, allowDirectMessages: checked })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Section Sécurité */}
          {activeSection === 'security' && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Shield className='h-5 w-5' />
                  Sécurité
                </CardTitle>
                <CardDescription>
                  Renforcez la sécurité de votre compte
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div className='space-y-4'>
                  <div className='flex items-center justify-between'>
                    <div className='space-y-1'>
                      <p className='font-medium'>
                        Authentification à deux facteurs
                      </p>
                      <p className='text-sm text-gray-500'>
                        Ajouter une couche de sécurité supplémentaire
                      </p>
                    </div>
                    <Switch
                      checked={security.twoFactorEnabled}
                      onCheckedChange={(checked: boolean) =>
                        setSecurity({ ...security, twoFactorEnabled: checked })
                      }
                    />
                  </div>

                  <div className='flex items-center justify-between'>
                    <div className='space-y-1'>
                      <p className='font-medium'>Sauvegarde par email</p>
                      <p className='text-sm text-gray-500'>
                        Envoyer une copie de sauvegarde à votre email
                      </p>
                    </div>
                    <Switch
                      checked={security.emailBackup}
                      onCheckedChange={(checked: boolean) =>
                        setSecurity({ ...security, emailBackup: checked })
                      }
                    />
                  </div>

                  <Separator />

                  <div className='space-y-2'>
                    <label className='text-sm font-medium'>
                      Délai d'expiration de session
                    </label>
                    <Select
                      value={security.sessionTimeout.toString()}
                      onValueChange={(value: string) =>
                        setSecurity({
                          ...security,
                          sessionTimeout: parseInt(value),
                        })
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
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Boutons d'actions */}
          <div className='flex items-center gap-4 pt-6'>
            <Button
              onClick={handleSave}
              disabled={saving}
              className='flex items-center gap-2'
            >
              {saving ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : (
                <Save className='h-4 w-4' />
              )}
              {saving ? 'Sauvegarde...' : 'Sauvegarder'}
            </Button>

            <Button
              variant='outline'
              onClick={handleReset}
              className='flex items-center gap-2'
            >
              <RotateCcw className='h-4 w-4' />
              Réinitialiser
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
