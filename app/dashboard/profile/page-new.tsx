'use client'

import { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from '@/hooks/use-toast'
import {
  User,
  Camera,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Settings,
  Save,
  Edit3,
  Shield,
  Activity,
  Loader2,
  CheckCircle,
  Eye,
  EyeOff,
  Download,
  Trash2,
  AlertTriangle,
  Bell,
  Globe,
  Clock,
  Lock,
} from 'lucide-react'
import { userApiService } from '@/lib/user-api'
import type {
  UserProfileDto,
  UserStatsDto,
  UpdateUserRequest,
  ChangePasswordRequest,
  UserPreferences,
} from '@/types/user'

// Schémas de validation
const profileSchema = z.object({
  firstName: z.string().min(1, 'Le prénom est requis'),
  lastName: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide'),
  phoneNumber: z.string().optional(),
  bio: z
    .string()
    .max(500, 'La bio ne peut pas dépasser 500 caractères')
    .optional(),
  location: z.string().optional(),
  website: z.string().url('URL invalide').optional().or(z.literal('')),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Le mot de passe actuel est requis'),
    newPassword: z
      .string()
      .min(8, 'Le nouveau mot de passe doit contenir au moins 8 caractères'),
    confirmPassword: z.string().min(1, 'La confirmation est requise'),
  })
  .refine(data => data.newPassword === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
  })

const deleteAccountSchema = z.object({
  confirmationPassword: z.string().min(1, 'Le mot de passe est requis'),
  reason: z.string().optional(),
})

type ProfileFormData = z.infer<typeof profileSchema>
type PasswordFormData = z.infer<typeof passwordSchema>
type DeleteAccountFormData = z.infer<typeof deleteAccountSchema>

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('personal')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<UserProfileDto | null>(null)
  const [stats, setStats] = useState<UserStatsDto | null>(null)
  const [preferences, setPreferences] = useState<UserPreferences | null>(null)
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  })
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false)

  // Formulaires
  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  })

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  })

  const deleteForm = useForm<DeleteAccountFormData>({
    resolver: zodResolver(deleteAccountSchema),
  })

  // Chargement des données initiales
  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [profileData, statsData, preferencesData] = await Promise.all([
        userApiService.getProfile(),
        userApiService.getUserStats(),
        userApiService.getUserPreferences(),
      ])

      setProfile(profileData)
      setStats(statsData)
      setPreferences(preferencesData)

      // Initialiser le formulaire avec les données du profil
      profileForm.reset({
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        email: profileData.email,
        phoneNumber: profileData.phoneNumber || '',
        bio: profileData.bio || '',
        location: profileData.location || '',
        website: profileData.website || '',
      })
    } catch (error) {
      console.error('Erreur lors du chargement:', error)
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les données du profil',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [profileForm])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Gestion de la mise à jour du profil
  const onSubmitProfile = useCallback(async (data: ProfileFormData) => {
    try {
      setSaving(true)
      const updateData: UpdateUserRequest = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phoneNumber: data.phoneNumber || undefined,
        bio: data.bio || undefined,
        location: data.location || undefined,
        website: data.website || undefined,
      }

      const updatedProfile = await userApiService.updateProfile(updateData)
      setProfile(updatedProfile)

      toast({
        title: 'Succès',
        description: 'Profil mis à jour avec succès',
      })
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error)
      toast({
        title: 'Erreur',
        description: 'Impossible de mettre à jour le profil',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }, [])

  // Gestion du changement de mot de passe
  const onSubmitPassword = useCallback(
    async (data: PasswordFormData) => {
      try {
        setSaving(true)
        const passwordData: ChangePasswordRequest = {
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
          confirmPassword: data.confirmPassword,
        }

        await userApiService.changePassword(passwordData)
        passwordForm.reset()
        setIsPasswordDialogOpen(false)

        toast({
          title: 'Succès',
          description: 'Mot de passe modifié avec succès',
        })
      } catch (error) {
        console.error('Erreur lors du changement de mot de passe:', error)
        toast({
          title: 'Erreur',
          description: 'Impossible de modifier le mot de passe',
          variant: 'destructive',
        })
      } finally {
        setSaving(false)
      }
    },
    [passwordForm]
  )

  // Gestion de la 2FA
  const handle2FA = useCallback(
    async (enable: boolean) => {
      try {
        setSaving(true)
        const action = enable ? 'enable' : 'disable'
        await userApiService.manageTwoFactor(action)

        if (profile) {
          setProfile({ ...profile, is2FAEnabled: enable })
        }

        toast({
          title: 'Succès',
          description: `Authentification à deux facteurs ${enable ? 'activée' : 'désactivée'}`,
        })
      } catch (error) {
        console.error('Erreur 2FA:', error)
        toast({
          title: 'Erreur',
          description: 'Impossible de modifier la 2FA',
          variant: 'destructive',
        })
      } finally {
        setSaving(false)
      }
    },
    [profile]
  )

  // Vérification email
  const handleEmailVerification = useCallback(async () => {
    try {
      setSaving(true)
      await userApiService.requestEmailVerification()

      toast({
        title: 'Succès',
        description: 'Email de vérification envoyé',
      })
    } catch (error) {
      console.error('Erreur vérification email:', error)
      toast({
        title: 'Erreur',
        description: "Impossible d'envoyer l'email de vérification",
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }, [])

  // Export des données
  const handleExportData = useCallback(async () => {
    try {
      setSaving(true)
      const data = await userApiService.exportUserData()

      // Créer un lien de téléchargement
      const url = window.URL.createObjectURL(data)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = `publimatik-export-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: 'Succès',
        description: 'Données exportées avec succès',
      })
    } catch (error) {
      console.error('Erreur export:', error)
      toast({
        title: 'Erreur',
        description: "Impossible d'exporter les données",
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }, [])

  // Suppression du compte
  const onSubmitDelete = useCallback(async (data: DeleteAccountFormData) => {
    // Utilisation explicite pour éviter l'avertissement eslint
    void data

    try {
      setSaving(true)
      await userApiService.deleteAccount()

      toast({
        title: 'Compte supprimé',
        description: 'Votre compte sera supprimé dans 30 jours',
      })

      // Redirection vers la déconnexion
      window.location.href = '/logout'
    } catch (error) {
      console.error('Erreur suppression compte:', error)
      toast({
        title: 'Erreur',
        description: 'Impossible de supprimer le compte',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }, [])

  // Mise à jour des préférences
  const updatePreferences = useCallback(
    async (newPrefs: Partial<UserPreferences>) => {
      try {
        await userApiService.updateUserPreferences(newPrefs)
        setPreferences(prev => (prev ? { ...prev, ...newPrefs } : null))

        toast({
          title: 'Succès',
          description: 'Préférences mises à jour',
        })
      } catch (error) {
        console.error('Erreur préférences:', error)
        toast({
          title: 'Erreur',
          description: 'Impossible de mettre à jour les préférences',
          variant: 'destructive',
        })
      }
    },
    []
  )

  if (loading) {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <Loader2 className='h-8 w-8 animate-spin' />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <div className='text-center'>
          <p className='text-lg font-medium'>Profil introuvable</p>
          <Button onClick={loadData} className='mt-4'>
            Réessayer
          </Button>
        </div>
      </div>
    )
  }

  const menuItems = [
    {
      id: 'personal',
      label: 'Informations personnelles',
      icon: User,
    },
    {
      id: 'preferences',
      label: 'Préférences',
      icon: Settings,
    },
    {
      id: 'security',
      label: 'Sécurité',
      icon: Shield,
    },
    {
      id: 'activity',
      label: 'Activité',
      icon: Activity,
    },
  ]

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-2xl font-bold'>Profil utilisateur</h1>
          <p className='text-gray-600'>
            Gérez vos informations personnelles et préférences de compte
          </p>
        </div>
        <div className='flex items-center gap-3'>
          <Button
            onClick={handleExportData}
            variant='outline'
            disabled={saving}
          >
            <Download className='mr-2 h-4 w-4' />
            Exporter mes données
          </Button>
        </div>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-4 gap-6'>
        {/* Navigation */}
        <div className='md:col-span-1'>
          <Card>
            <CardContent className='p-0'>
              <nav className='flex flex-col'>
                {menuItems.map(item => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
                        activeTab === item.id
                          ? 'border-r-2 border-blue-600 bg-blue-50 text-blue-600'
                          : 'text-gray-700'
                      }`}
                    >
                      <Icon className='mr-3 h-4 w-4' />
                      {item.label}
                    </button>
                  )
                })}
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Contenu */}
        <div className='md:col-span-3'>
          {/* Onglet Informations personnelles */}
          {activeTab === 'personal' && (
            <div className='space-y-6'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <User className='h-5 w-5' />
                    Informations personnelles
                  </CardTitle>
                  <CardDescription>
                    Mettez à jour vos informations de profil
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='space-y-6'>
                    {/* Avatar */}
                    <div className='flex items-center space-x-4'>
                      <Avatar className='h-20 w-20'>
                        <AvatarImage src={profile.avatarUrl} />
                        <AvatarFallback className='text-lg'>
                          {profile.firstName[0]}
                          {profile.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <Button size='sm' className='mb-2'>
                          <Camera className='mr-2 h-4 w-4' />
                          Changer la photo
                        </Button>
                        <p className='text-sm text-gray-600'>
                          JPG, PNG ou GIF. Taille maximale: 2MB.
                        </p>
                      </div>
                    </div>

                    {/* Formulaire de profil */}
                    <Form {...profileForm}>
                      <form
                        onSubmit={profileForm.handleSubmit(onSubmitProfile)}
                        className='space-y-4'
                      >
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                          <FormField
                            control={profileForm.control}
                            name='firstName'
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Prénom</FormLabel>
                                <FormControl>
                                  <Input {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={profileForm.control}
                            name='lastName'
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Nom</FormLabel>
                                <FormControl>
                                  <Input {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={profileForm.control}
                          name='email'
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className='flex items-center gap-2'>
                                <Mail className='h-4 w-4' />
                                Email
                                {profile.isEmailVerified ? (
                                  <Badge variant='outline' className='ml-2'>
                                    <CheckCircle className='mr-1 h-3 w-3' />
                                    Vérifié
                                  </Badge>
                                ) : (
                                  <Badge variant='destructive' className='ml-2'>
                                    Non vérifié
                                  </Badge>
                                )}
                              </FormLabel>
                              <FormControl>
                                <div className='flex gap-2'>
                                  <Input {...field} />
                                  {!profile.isEmailVerified && (
                                    <Button
                                      type='button'
                                      variant='outline'
                                      onClick={handleEmailVerification}
                                      disabled={saving}
                                    >
                                      Vérifier
                                    </Button>
                                  )}
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={profileForm.control}
                          name='phoneNumber'
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className='flex items-center gap-2'>
                                <Phone className='h-4 w-4' />
                                Téléphone
                              </FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={profileForm.control}
                          name='bio'
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Bio</FormLabel>
                              <FormControl>
                                <Textarea
                                  {...field}
                                  placeholder='Parlez-nous de vous...'
                                  rows={3}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                          <FormField
                            control={profileForm.control}
                            name='location'
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className='flex items-center gap-2'>
                                  <MapPin className='h-4 w-4' />
                                  Localisation
                                </FormLabel>
                                <FormControl>
                                  <Input {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={profileForm.control}
                            name='website'
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className='flex items-center gap-2'>
                                  <Globe className='h-4 w-4' />
                                  Site web
                                </FormLabel>
                                <FormControl>
                                  <Input {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className='flex justify-end'>
                          <Button type='submit' disabled={saving}>
                            {saving ? (
                              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                            ) : (
                              <Save className='mr-2 h-4 w-4' />
                            )}
                            Sauvegarder
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </div>
                </CardContent>
              </Card>

              {/* Statistiques */}
              {stats && (
                <Card>
                  <CardHeader>
                    <CardTitle>Statistiques du compte</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                      <div className='text-center p-4 border rounded-lg'>
                        <div className='text-2xl font-bold text-blue-600'>
                          {stats.totalPosts}
                        </div>
                        <div className='text-sm text-gray-600'>
                          Posts totaux
                        </div>
                      </div>
                      <div className='text-center p-4 border rounded-lg'>
                        <div className='text-2xl font-bold text-green-600'>
                          {stats.publishedPosts}
                        </div>
                        <div className='text-sm text-gray-600'>
                          Posts publiés
                        </div>
                      </div>
                      <div className='text-center p-4 border rounded-lg'>
                        <div className='text-2xl font-bold text-orange-600'>
                          {stats.draftPosts}
                        </div>
                        <div className='text-sm text-gray-600'>Brouillons</div>
                      </div>
                      <div className='text-center p-4 border rounded-lg'>
                        <div className='text-2xl font-bold text-purple-600'>
                          {stats.totalConnections}
                        </div>
                        <div className='text-sm text-gray-600'>Connexions</div>
                      </div>
                    </div>
                    <div className='mt-4 flex items-center gap-4 text-sm text-gray-600'>
                      <div className='flex items-center gap-1'>
                        <Calendar className='h-4 w-4' />
                        Membre depuis:{' '}
                        {new Date(stats.memberSince).toLocaleDateString()}
                      </div>
                      <div className='flex items-center gap-1'>
                        <Clock className='h-4 w-4' />
                        Dernière connexion:{' '}
                        {new Date(stats.lastLoginAt).toLocaleDateString()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Onglet Préférences */}
          {activeTab === 'preferences' && preferences && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Settings className='h-5 w-5' />
                  Préférences
                </CardTitle>
                <CardDescription>
                  Personnalisez votre expérience sur la plateforme
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-6'>
                {/* Langue */}
                <div>
                  <Label className='text-base font-medium'>Langue</Label>
                  <p className='text-sm text-gray-600 mb-3'>
                    Choisissez votre langue préférée
                  </p>
                  <Select
                    value={preferences.language}
                    onValueChange={value =>
                      updatePreferences({ language: value })
                    }
                  >
                    <SelectTrigger className='w-[200px]'>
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

                <Separator />

                {/* Fuseau horaire */}
                <div>
                  <Label className='text-base font-medium'>
                    Fuseau horaire
                  </Label>
                  <p className='text-sm text-gray-600 mb-3'>
                    Définissez votre fuseau horaire
                  </p>
                  <Select
                    value={preferences.timezone}
                    onValueChange={value =>
                      updatePreferences({ timezone: value })
                    }
                  >
                    <SelectTrigger className='w-[250px]'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='Europe/Paris'>
                        Europe/Paris (UTC+1)
                      </SelectItem>
                      <SelectItem value='Europe/London'>
                        Europe/London (UTC+0)
                      </SelectItem>
                      <SelectItem value='America/New_York'>
                        America/New_York (UTC-5)
                      </SelectItem>
                      <SelectItem value='America/Los_Angeles'>
                        America/Los_Angeles (UTC-8)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                {/* Notifications */}
                <div>
                  <Label className='text-base font-medium flex items-center gap-2'>
                    <Bell className='h-4 w-4' />
                    Notifications
                  </Label>
                  <p className='text-sm text-gray-600 mb-4'>
                    Gérez vos préférences de notification
                  </p>
                  <div className='space-y-4'>
                    <div className='flex items-center justify-between'>
                      <div>
                        <div className='font-medium'>Email</div>
                        <div className='text-sm text-gray-600'>
                          Recevoir des notifications par email
                        </div>
                      </div>
                      <Switch
                        checked={preferences.notifications.email}
                        onCheckedChange={checked =>
                          updatePreferences({
                            notifications: {
                              ...preferences.notifications,
                              email: checked,
                            },
                          })
                        }
                      />
                    </div>
                    <div className='flex items-center justify-between'>
                      <div>
                        <div className='font-medium'>Push</div>
                        <div className='text-sm text-gray-600'>
                          Recevoir des notifications push
                        </div>
                      </div>
                      <Switch
                        checked={preferences.notifications.push}
                        onCheckedChange={checked =>
                          updatePreferences({
                            notifications: {
                              ...preferences.notifications,
                              push: checked,
                            },
                          })
                        }
                      />
                    </div>
                    <div className='flex items-center justify-between'>
                      <div>
                        <div className='font-medium'>SMS</div>
                        <div className='text-sm text-gray-600'>
                          Recevoir des notifications par SMS
                        </div>
                      </div>
                      <Switch
                        checked={preferences.notifications.sms}
                        onCheckedChange={checked =>
                          updatePreferences({
                            notifications: {
                              ...preferences.notifications,
                              sms: checked,
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Thème */}
                <div>
                  <Label className='text-base font-medium'>Thème</Label>
                  <p className='text-sm text-gray-600 mb-3'>
                    Choisissez l&apos;apparence de l&apos;interface
                  </p>
                  <Select
                    value={preferences.theme}
                    onValueChange={value => updatePreferences({ theme: value })}
                  >
                    <SelectTrigger className='w-[150px]'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='light'>Clair</SelectItem>
                      <SelectItem value='dark'>Sombre</SelectItem>
                      <SelectItem value='system'>Système</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Onglet Sécurité */}
          {activeTab === 'security' && (
            <div className='space-y-6'>
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Shield className='h-5 w-5' />
                    Sécurité du compte
                  </CardTitle>
                  <CardDescription>
                    Gérez la sécurité et les paramètres d&apos;accès de votre
                    compte
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-6'>
                  {/* Changement de mot de passe */}
                  <div>
                    <div className='flex items-center justify-between'>
                      <div>
                        <h4 className='font-medium'>Mot de passe</h4>
                        <p className='text-sm text-gray-600'>
                          Modifiez votre mot de passe
                        </p>
                      </div>
                      <Dialog
                        open={isPasswordDialogOpen}
                        onOpenChange={setIsPasswordDialogOpen}
                      >
                        <DialogTrigger asChild>
                          <Button variant='outline'>
                            <Lock className='mr-2 h-4 w-4' />
                            Changer le mot de passe
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Changer le mot de passe</DialogTitle>
                            <DialogDescription>
                              Entrez votre mot de passe actuel et le nouveau mot
                              de passe
                            </DialogDescription>
                          </DialogHeader>
                          <Form {...passwordForm}>
                            <form
                              onSubmit={passwordForm.handleSubmit(
                                onSubmitPassword
                              )}
                              className='space-y-4'
                            >
                              <FormField
                                control={passwordForm.control}
                                name='currentPassword'
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Mot de passe actuel</FormLabel>
                                    <FormControl>
                                      <div className='relative'>
                                        <Input
                                          {...field}
                                          type={
                                            showPassword.current
                                              ? 'text'
                                              : 'password'
                                          }
                                        />
                                        <Button
                                          type='button'
                                          variant='ghost'
                                          size='sm'
                                          className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
                                          onClick={() =>
                                            setShowPassword(prev => ({
                                              ...prev,
                                              current: !prev.current,
                                            }))
                                          }
                                        >
                                          {showPassword.current ? (
                                            <EyeOff className='h-4 w-4' />
                                          ) : (
                                            <Eye className='h-4 w-4' />
                                          )}
                                        </Button>
                                      </div>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={passwordForm.control}
                                name='newPassword'
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Nouveau mot de passe</FormLabel>
                                    <FormControl>
                                      <div className='relative'>
                                        <Input
                                          {...field}
                                          type={
                                            showPassword.new
                                              ? 'text'
                                              : 'password'
                                          }
                                        />
                                        <Button
                                          type='button'
                                          variant='ghost'
                                          size='sm'
                                          className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
                                          onClick={() =>
                                            setShowPassword(prev => ({
                                              ...prev,
                                              new: !prev.new,
                                            }))
                                          }
                                        >
                                          {showPassword.new ? (
                                            <EyeOff className='h-4 w-4' />
                                          ) : (
                                            <Eye className='h-4 w-4' />
                                          )}
                                        </Button>
                                      </div>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={passwordForm.control}
                                name='confirmPassword'
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>
                                      Confirmer le nouveau mot de passe
                                    </FormLabel>
                                    <FormControl>
                                      <div className='relative'>
                                        <Input
                                          {...field}
                                          type={
                                            showPassword.confirm
                                              ? 'text'
                                              : 'password'
                                          }
                                        />
                                        <Button
                                          type='button'
                                          variant='ghost'
                                          size='sm'
                                          className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
                                          onClick={() =>
                                            setShowPassword(prev => ({
                                              ...prev,
                                              confirm: !prev.confirm,
                                            }))
                                          }
                                        >
                                          {showPassword.confirm ? (
                                            <EyeOff className='h-4 w-4' />
                                          ) : (
                                            <Eye className='h-4 w-4' />
                                          )}
                                        </Button>
                                      </div>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <DialogFooter>
                                <Button
                                  type='button'
                                  variant='outline'
                                  onClick={() => setIsPasswordDialogOpen(false)}
                                >
                                  Annuler
                                </Button>
                                <Button type='submit' disabled={saving}>
                                  {saving && (
                                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                                  )}
                                  Changer le mot de passe
                                </Button>
                              </DialogFooter>
                            </form>
                          </Form>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>

                  <Separator />

                  {/* Authentification à deux facteurs */}
                  <div>
                    <div className='flex items-center justify-between'>
                      <div>
                        <h4 className='font-medium'>
                          Authentification à deux facteurs
                        </h4>
                        <p className='text-sm text-gray-600'>
                          Sécurisez votre compte avec la 2FA
                        </p>
                      </div>
                      <div className='flex items-center gap-3'>
                        {profile.is2FAEnabled && (
                          <Badge variant='outline' className='text-green-600'>
                            <CheckCircle className='mr-1 h-3 w-3' />
                            Activée
                          </Badge>
                        )}
                        <Switch
                          checked={profile.is2FAEnabled}
                          onCheckedChange={handle2FA}
                          disabled={saving}
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Zone de danger */}
                  <div className='border border-red-200 rounded-lg p-4 bg-red-50'>
                    <h4 className='font-medium text-red-800 mb-2'>
                      Zone de danger
                    </h4>
                    <p className='text-sm text-red-700 mb-4'>
                      Ces actions sont irréversibles. Procédez avec prudence.
                    </p>
                    <Dialog
                      open={isDeleteDialogOpen}
                      onOpenChange={setIsDeleteDialogOpen}
                    >
                      <DialogTrigger asChild>
                        <Button variant='destructive'>
                          <Trash2 className='mr-2 h-4 w-4' />
                          Supprimer mon compte
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle className='flex items-center gap-2 text-red-600'>
                            <AlertTriangle className='h-5 w-5' />
                            Supprimer le compte
                          </DialogTitle>
                          <DialogDescription>
                            Cette action est irréversible. Toutes vos données
                            seront supprimées définitivement après 30 jours.
                          </DialogDescription>
                        </DialogHeader>
                        <Form {...deleteForm}>
                          <form
                            onSubmit={deleteForm.handleSubmit(onSubmitDelete)}
                            className='space-y-4'
                          >
                            <FormField
                              control={deleteForm.control}
                              name='confirmationPassword'
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>
                                    Confirmez avec votre mot de passe
                                  </FormLabel>
                                  <FormControl>
                                    <Input {...field} type='password' />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={deleteForm.control}
                              name='reason'
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Raison (optionnel)</FormLabel>
                                  <FormControl>
                                    <Textarea
                                      {...field}
                                      placeholder='Pourquoi supprimez-vous votre compte ?'
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <DialogFooter>
                              <Button
                                type='button'
                                variant='outline'
                                onClick={() => setIsDeleteDialogOpen(false)}
                              >
                                Annuler
                              </Button>
                              <Button
                                type='submit'
                                variant='destructive'
                                disabled={saving}
                              >
                                {saving && (
                                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                                )}
                                Supprimer définitivement
                              </Button>
                            </DialogFooter>
                          </form>
                        </Form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Onglet Activité */}
          {activeTab === 'activity' && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Activity className='h-5 w-5' />
                  Journal d&apos;activité
                </CardTitle>
                <CardDescription>
                  Historique de vos dernières actions sur la plateforme
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  {[
                    {
                      action: 'Connexion',
                      time: 'Il y a 5 minutes',
                      location: 'Paris, France',
                      ip: '192.168.1.1',
                    },
                    {
                      action: 'Modification du profil',
                      time: 'Il y a 1 heure',
                      location: 'Dashboard',
                      ip: '192.168.1.1',
                    },
                    {
                      action: 'Création d&apos;un post',
                      time: 'Il y a 3 heures',
                      location: 'Éditeur',
                      ip: '192.168.1.1',
                    },
                    {
                      action: 'Connexion',
                      time: 'Hier',
                      location: 'Paris, France',
                      ip: '192.168.1.2',
                    },
                    {
                      action: 'Changement de mot de passe',
                      time: 'Il y a 3 jours',
                      location: 'Sécurité',
                      ip: '192.168.1.1',
                    },
                  ].map((activity, index) => (
                    <div
                      key={index}
                      className='flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50'
                    >
                      <div>
                        <p className='font-medium'>{activity.action}</p>
                        <p className='text-sm text-gray-600'>
                          {activity.location} • IP: {activity.ip}
                        </p>
                      </div>
                      <span className='text-sm text-gray-500'>
                        {activity.time}
                      </span>
                    </div>
                  ))}
                </div>
                <div className='mt-6 text-center'>
                  <Button variant='outline'>Voir plus d&apos;activités</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
