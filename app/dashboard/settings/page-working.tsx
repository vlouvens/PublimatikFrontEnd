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
  })

  const [privacy, setPrivacy] = useState({
    profileVisibility: 'public',
    showEmail: false,
    showPhone: false,
    indexing: true,
  })

  const [security, setSecurity] = useState({
    twoFactor: false,
    loginAlerts: true,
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
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Sauvegarder dans localStorage
    localStorage.setItem(
      'settings',
      JSON.stringify({
        appearance,
        notifications,
        privacy,
        security,
      })
    )

    setSaving(false)
    setShowSuccessMessage(true)
    setTimeout(() => setShowSuccessMessage(false), 3000)
  }

  const handleReset = () => {
    if (window.confirm('Réinitialiser tous les paramètres ?')) {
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
      })
      setPrivacy({
        profileVisibility: 'public',
        showEmail: false,
        showPhone: false,
        indexing: true,
      })
      setSecurity({
        twoFactor: false,
        loginAlerts: true,
        sessionTimeout: 60,
        apiAccess: false,
      })
      localStorage.removeItem('settings')
    }
  }

  return (
    <div className='p-6 space-y-8'>
      {/* En-tête */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold'>Paramètres</h1>
          <p className='text-gray-500 mt-1'>
            Configurez vos préférences et paramètres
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
        {/* Navigation */}
        <div className='lg:col-span-1'>
          <div className='space-y-1'>
            {sections.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-left rounded-md transition-colors ${
                  activeSection === id
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className='h-4 w-4' />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Contenu */}
        <div className='lg:col-span-3'>
          {/* Apparence */}
          {activeSection === 'appearance' && (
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
                    value={appearance.theme}
                    onValueChange={value =>
                      setAppearance({ ...appearance, theme: value })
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
                    value={appearance.language}
                    onValueChange={value =>
                      setAppearance({ ...appearance, language: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='fr'>Français</SelectItem>
                      <SelectItem value='en'>English</SelectItem>
                      <SelectItem value='es'>Español</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    Fuseau horaire
                  </label>
                  <Select
                    value={appearance.timezone}
                    onValueChange={value =>
                      setAppearance({ ...appearance, timezone: value })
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
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notifications */}
          {activeSection === 'notifications' && (
            <div className='space-y-6'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Mail className='h-5 w-5' />
                    Notifications par email
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <div className='font-medium'>Notifications email</div>
                      <div className='text-sm text-gray-500'>
                        Recevoir des notifications par email
                      </div>
                    </div>
                    <Switch
                      checked={notifications.emailNotifications}
                      onCheckedChange={checked =>
                        setNotifications({
                          ...notifications,
                          emailNotifications: checked,
                        })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div>
                      <div className='font-medium'>Marketing</div>
                      <div className='text-sm text-gray-500'>
                        Emails promotionnels
                      </div>
                    </div>
                    <Switch
                      checked={notifications.marketing}
                      onCheckedChange={checked =>
                        setNotifications({
                          ...notifications,
                          marketing: checked,
                        })
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Smartphone className='h-5 w-5' />
                    Notifications push
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='flex items-center justify-between'>
                    <div>
                      <div className='font-medium'>Notifications push</div>
                      <div className='text-sm text-gray-500'>
                        Sur votre appareil mobile
                      </div>
                    </div>
                    <Switch
                      checked={notifications.pushNotifications}
                      onCheckedChange={checked =>
                        setNotifications({
                          ...notifications,
                          pushNotifications: checked,
                        })
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Confidentialité */}
          {activeSection === 'privacy' && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Eye className='h-5 w-5' />
                  Confidentialité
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
                    value={privacy.profileVisibility}
                    onValueChange={value =>
                      setPrivacy({ ...privacy, profileVisibility: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='public'>Public</SelectItem>
                      <SelectItem value='private'>Privé</SelectItem>
                      <SelectItem value='contacts'>
                        Contacts seulement
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className='space-y-4'>
                  <div className='flex items-center justify-between'>
                    <div className='font-medium'>Afficher l'email</div>
                    <Switch
                      checked={privacy.showEmail}
                      onCheckedChange={checked =>
                        setPrivacy({ ...privacy, showEmail: checked })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div className='font-medium'>Afficher le téléphone</div>
                    <Switch
                      checked={privacy.showPhone}
                      onCheckedChange={checked =>
                        setPrivacy({ ...privacy, showPhone: checked })
                      }
                    />
                  </div>
                  <div className='flex items-center justify-between'>
                    <div className='font-medium'>
                      Indexation moteurs de recherche
                    </div>
                    <Switch
                      checked={privacy.indexing}
                      onCheckedChange={checked =>
                        setPrivacy({ ...privacy, indexing: checked })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Sécurité */}
          {activeSection === 'security' && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Shield className='h-5 w-5' />
                  Sécurité
                </CardTitle>
                <CardDescription>
                  Configurez la sécurité de votre compte
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                <div className='flex items-center justify-between'>
                  <div>
                    <div className='font-medium'>
                      Authentification à deux facteurs
                    </div>
                    <div className='text-sm text-gray-500'>
                      Sécurisez votre compte avec 2FA
                    </div>
                  </div>
                  <Switch
                    checked={security.twoFactor}
                    onCheckedChange={checked =>
                      setSecurity({ ...security, twoFactor: checked })
                    }
                  />
                </div>

                <div className='flex items-center justify-between'>
                  <div>
                    <div className='font-medium'>Alertes de connexion</div>
                    <div className='text-sm text-gray-500'>
                      Notifications lors de nouvelles connexions
                    </div>
                  </div>
                  <Switch
                    checked={security.loginAlerts}
                    onCheckedChange={checked =>
                      setSecurity({ ...security, loginAlerts: checked })
                    }
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    Délai d'expiration de session (minutes)
                  </label>
                  <Select
                    value={security.sessionTimeout.toString()}
                    onValueChange={value =>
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

                <div className='flex items-center justify-between'>
                  <div>
                    <div className='font-medium'>Accès API</div>
                    <div className='text-sm text-gray-500'>
                      Permettre l'accès via API
                    </div>
                  </div>
                  <Switch
                    checked={security.apiAccess}
                    onCheckedChange={checked =>
                      setSecurity({ ...security, apiAccess: checked })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
