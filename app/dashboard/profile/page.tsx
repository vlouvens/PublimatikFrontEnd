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
import { useSecurityMeasures, useSessionSecurity } from '@/hooks/use-security'
import {
  PasswordStrengthIndicator,
  SecurityAlert,
} from '@/components/ui/security-indicators'
import type {
  UserProfileDto,
  UserStatsDto,
  UpdateUserRequest,
  ChangePasswordRequest,
  UserPreferences,
} from '@/types/user'

// Schémas de validation avec sécurité renforcée
const profileSchema = z.object({
  firstName: z
    .string()
    .min(1, 'Le prénom est requis')
    .max(50, 'Le prénom ne peut pas dépasser 50 caractères')
    .regex(/^[a-zA-ZÀ-ÿ\s-']+$/, 'Le prénom contient des caractères invalides'),
  lastName: z
    .string()
    .min(1, 'Le nom est requis')
    .max(50, 'Le nom ne peut pas dépasser 50 caractères')
    .regex(/^[a-zA-ZÀ-ÿ\s-']+$/, 'Le nom contient des caractères invalides'),
  email: z.string().email('Email invalide').max(255, 'Email trop long'),
  phoneNumber: z
    .string()
    .regex(/^[+]?[\d\s\-\(\)]+$/, 'Format de téléphone invalide')
    .max(20, 'Numéro de téléphone trop long')
    .optional()
    .or(z.literal('')),
  bio: z
    .string()
    .max(500, 'La bio ne peut pas dépasser 500 caractères')
    .refine(
      val => !val || !/<script|javascript:|on\w+=/i.test(val),
      'La bio contient du contenu non autorisé'
    )
    .optional(),
  location: z
    .string()
    .max(100, 'La localisation ne peut pas dépasser 100 caractères')
    .optional(),
  website: z
    .string()
    .max(255, 'URL trop longue')
    .refine(
      val =>
        !val ||
        val === '' ||
        /^https?:\/\/(www\.)?[a-z0-9]+([-.]{1}[a-z0-9]+)*\.[a-z]{2,}(:[0-9]{1,5})?(\/.*)?$/i.test(
          val
        ),
      'URL invalide (doit commencer par http:// ou https://)'
    )
    .optional()
    .or(z.literal('')),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Le mot de passe actuel est requis'),
    newPassword: z
      .string()
      .min(12, 'Le nouveau mot de passe doit contenir au moins 12 caractères')
      .max(128, 'Le mot de passe ne peut pas dépasser 128 caractères')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        'Le mot de passe doit contenir au moins une minuscule, une majuscule, un chiffre et un caractère spécial'
      )
      .refine(
        val => !/(.)\1{2,}/.test(val),
        'Le mot de passe ne doit pas contenir plus de 2 caractères identiques consécutifs'
      ),
    confirmPassword: z.string().min(1, 'La confirmation est requise'),
  })
  .refine(data => data.newPassword === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
  })
  .refine(data => data.currentPassword !== data.newPassword, {
    message: "Le nouveau mot de passe doit être différent de l'ancien",
    path: ['newPassword'],
  })

const deleteAccountSchema = z.object({
  confirmationPassword: z.string().min(1, 'Le mot de passe est requis'),
  confirmationText: z
    .string()
    .min(1, 'Veuillez taper "SUPPRIMER" pour confirmer')
    .refine(
      val => val === 'SUPPRIMER',
      'Vous devez taper exactement "SUPPRIMER" pour confirmer'
    ),
  reason: z
    .string()
    .max(500, 'La raison ne peut pas dépasser 500 caractères')
    .refine(
      val => !val || !/<script|javascript:|on\w+=/i.test(val),
      'La raison contient du contenu non autorisé'
    )
    .optional(),
})

type ProfileFormData = z.infer<typeof profileSchema>
type PasswordFormData = z.infer<typeof passwordSchema>
type DeleteAccountFormData = z.infer<typeof deleteAccountSchema>

export default function ProfilePage() {
  // Fonction de déconnexion
  const handleLogout = async () => {
    try {
      await import('@/services/authService').then(mod => mod.authService.logout())
      // Nettoyage universel côté client
      if (typeof window !== 'undefined') {
        // Supprime les cookies de session (si HttpOnly, le backend doit les effacer)
        document.cookie.split(';').forEach(c => {
          document.cookie = c.replace(/^ +/, '').replace(/=.*/, '=;expires=' + new Date().toUTCString() + ';path=/');
        });
        // Supprime le localStorage/sessionStorage
        localStorage.clear();
        sessionStorage.clear();
      }
      toast({
        title: 'Déconnexion',
        description: 'Vous avez été déconnecté avec succès.',
      })
      // Reload forcé pour garantir la déconnexion
      window.location.href = '/login';
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'La déconnexion a échoué.',
        variant: 'destructive',
      })
    }
  }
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
  const [newPasswordValue, setNewPasswordValue] = useState('')

  // Hooks de sécurité
  const {
    sanitizeInput,
    recordFailedAttempt,
    resetSecurity,
    canPerformAction,
    validatePasswordStrength,
    detectAttackPattern,
    isSecure,
  } = useSecurityMeasures()

  const { updateActivity, checkSessionTimeout } = useSessionSecurity()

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
      const [profileData, statsData] = await Promise.all([
        userApiService.getProfile(),
        userApiService.getUserStats(),
      ])

      setProfile(profileData)
      setStats(statsData)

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

  // Gestion de la mise à jour du profil avec sécurité
  const onSubmitProfile = useCallback(
    async (data: ProfileFormData) => {
      // Vérifier les permissions de sécurité
      const securityCheck = canPerformAction()
      if (!securityCheck.allowed) {
        toast({
          title: 'Accès refusé',
          description: securityCheck.reason,
          variant: 'destructive',
        })
        return
      }

      // Vérifier l'activité de session
      const sessionCheck = checkSessionTimeout()
      if (sessionCheck.expired) {
        toast({
          title: 'Session expirée',
          description: 'Veuillez vous reconnecter',
          variant: 'destructive',
        })
        window.location.href = '/logout'
        return
      }

      // Détecter les patterns d'attaque dans les données
      const fieldsToCheck = [
        data.bio,
        data.location,
        data.website,
        data.firstName,
        data.lastName,
      ].filter(Boolean) as string[]
      const hasAttackPattern = fieldsToCheck.some(field =>
        detectAttackPattern(field)
      )

      if (hasAttackPattern) {
        recordFailedAttempt()
        toast({
          title: 'Données invalides',
          description: 'Le contenu soumis contient des éléments non autorisés',
          variant: 'destructive',
        })
        return
      }

      try {
        setSaving(true)
        updateActivity() // Mettre à jour l'activité de session

        // Nettoyer les données d'entrée
        const cleanData: UpdateUserRequest = {
          firstName: sanitizeInput(data.firstName),
          lastName: sanitizeInput(data.lastName),
          email: data.email, // Email n'a pas besoin de sanitization, déjà validé par Zod
          phoneNumber: data.phoneNumber
            ? sanitizeInput(data.phoneNumber)
            : undefined,
          bio: data.bio ? sanitizeInput(data.bio) : undefined,
          location: data.location ? sanitizeInput(data.location) : undefined,
          website: data.website ? data.website : undefined, // URL déjà validée par Zod
        }

        const updatedProfile = await userApiService.updateProfile(cleanData)
        setProfile(updatedProfile)
        resetSecurity() // Réinitialiser après succès

        toast({
          title: 'Succès',
          description: 'Profil mis à jour avec succès',
        })
      } catch (error) {
        recordFailedAttempt()
        console.error('Erreur lors de la mise à jour:', error)
        toast({
          title: 'Erreur',
          description: 'Impossible de mettre à jour le profil',
          variant: 'destructive',
        })
      } finally {
        setSaving(false)
      }
    },
    [
      canPerformAction,
      checkSessionTimeout,
      detectAttackPattern,
      recordFailedAttempt,
      sanitizeInput,
      resetSecurity,
      updateActivity,
    ]
  )

  // Gestion du changement de mot de passe avec sécurité renforcée
  const onSubmitPassword = useCallback(
    async (data: PasswordFormData) => {
      // Vérifier les permissions de sécurité
      const securityCheck = canPerformAction()
      if (!securityCheck.allowed) {
        toast({
          title: 'Accès refusé',
          description: securityCheck.reason,
          variant: 'destructive',
        })
        return
      }

      // Vérifier la force du mot de passe
      const passwordStrength = validatePasswordStrength(data.newPassword)
      if (!passwordStrength.isValid) {
        toast({
          title: 'Mot de passe faible',
          description: `Le mot de passe est ${passwordStrength.strength}. Utilisez un mot de passe plus fort.`,
          variant: 'destructive',
        })
        return
      }

      // Vérifier l'activité de session
      const sessionCheck = checkSessionTimeout()
      if (sessionCheck.expired) {
        toast({
          title: 'Session expirée',
          description: 'Veuillez vous reconnecter',
          variant: 'destructive',
        })
        window.location.href = '/logout'
        return
      }

      try {
        setSaving(true)
        updateActivity()

        const passwordData: ChangePasswordRequest = {
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
          confirmPassword: data.confirmPassword,
        }

        await userApiService.changePassword(passwordData)
        passwordForm.reset()
        setIsPasswordDialogOpen(false)
        resetSecurity() // Réinitialiser après succès

        toast({
          title: 'Succès',
          description: 'Mot de passe modifié avec succès',
        })
      } catch (error) {
        recordFailedAttempt()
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
    [
      canPerformAction,
      validatePasswordStrength,
      checkSessionTimeout,
      updateActivity,
      resetSecurity,
      recordFailedAttempt,
      passwordForm,
    ]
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
          <Button onClick={handleLogout} className='mt-4' variant='outline'>
            Se déconnecter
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
    // ...existing code...
    // Affichage du nom complet (juste avant le return)
  const fullName = profile.name || `${profile.firstName || ''} ${profile.lastName || ''}`.trim()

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
                              {profile.firstName && profile.firstName.length > 0
                                ? profile.firstName[0]
                                : ''}
                              {profile.lastName && profile.lastName.length > 0
                                ? profile.lastName[0]
                                : ''}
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

          {/* Onglet Sécurité */}
          {activeTab === 'security' && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Shield className='h-5 w-5' />
                  Sécurité du compte
                </CardTitle>
                <CardDescription>
                  Gérez la sécurité et les paramètres de votre compte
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
                            Entrez votre mot de passe actuel et le nouveau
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
                                          showPassword.new ? 'text' : 'password'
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
                                Changer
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
              </CardContent>
            </Card>
          )}

          {/* Autres onglets */}
          {activeTab === 'preferences' && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Settings className='h-5 w-5' />
                  Préférences
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='space-y-6'>
                  <div className='flex items-center justify-between'>
                    <h1 className='text-2xl font-bold'>{fullName}</h1>
                    <Button onClick={handleLogout} variant='outline'>
                      Se déconnecter
                    </Button>
                  </div>
                  <div className='flex items-center justify-between'>
                    <Label>Notifications push</Label>
                    <Switch />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'activity' && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Activity className='h-5 w-5' />
                  Activité récente
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className='text-gray-600'>
                  Historique des activités sur votre compte
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
