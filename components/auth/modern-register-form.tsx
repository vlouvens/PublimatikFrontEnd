'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Loader2,
  Building,
  Globe,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { authService } from '@/services/authService'
import { useAuthToast } from '@/hooks/use-auth-toast'
import { useI18nContext } from '@/components/providers/InternationalizationProvider'
import { authTranslations } from '@/lib/auth-translations'

const createRegisterSchema = (t: (key: string, fallback?: string) => string) =>
  z
    .object({
      name: z.string().min(1, t('validation.name_required', 'Name is required')),
      company: z
        .string()
        .min(1, t('validation.company_required', 'Company is required')),
      email: z
        .string()
        .email(t('validation.email_invalid', 'Invalid email address')),
      language: z.enum(['fr', 'en']).default('en'),
      password: z
        .string()
        .min(
          8,
          t(
            'validation.password_min_length',
            'Password must be at least 8 characters long'
          )
        ),
      confirmPassword: z.string(),
    })
    .refine(data => data.password === data.confirmPassword, {
      message: t('validation.passwords_no_match', 'Passwords do not match'),
      path: ['confirmPassword'],
    })

export function ModernRegisterForm() {
  const router = useRouter()
  const { t, locale, setLocale } = useI18nContext()
  const authToast = useAuthToast()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Fusionner les traductions d'auth avec les traductions existantes
  const getTranslation = (key: string, fallback?: string) => {
    const authTranslation = authTranslations[key as keyof typeof authTranslations]
    if (authTranslation) {
      return authTranslation[locale] || authTranslation.en || fallback || key
    }
    return t(key, fallback)
  }

  const registerSchema = createRegisterSchema(getTranslation)
  type RegisterForm = z.infer<typeof registerSchema>

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    setError,
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur', // Validation en temps réel
    defaultValues: {
      language: locale || 'en',
    },
  })

  const selectedLanguage = watch('language')

  const onSubmit = async (data: RegisterForm) => {
    try {
      setIsLoading(true)

      // Validation supplémentaire côté client
      if (!data.name.trim() || !data.email.trim() || !data.password) {
        const missingFields = []
        if (!data.name.trim()) missingFields.push('Nom')
        if (!data.email.trim()) missingFields.push('Email')
        if (!data.password) missingFields.push('Mot de passe')
        
        authToast.showValidationError(missingFields)
        return
      }

      // Validation du mot de passe
      if (data.password !== data.confirmPassword) {
        setError('confirmPassword', { 
          message: getTranslation('validation.passwords_no_match', 'Passwords do not match') 
        })
        authToast.showValidationError(['Les mots de passe ne correspondent pas'])
        return
      }

      // Mettre à jour la langue de l'interface
      if (data.language !== locale) {
        setLocale(data.language)
      }

      const response = await authService.register({
        name: data.name.trim(),
        company: data.company?.trim(),
        email: data.email.trim(),
        password: data.password,
        language: data.language,
      })

      if (response.success) {
        // Succès de l'inscription
        authToast.showRegisterSuccess()
        
        // Redirection sécurisée vers le dashboard
        console.log('🎉 Inscription réussie, préparation de la redirection vers /dashboard')
        
        // Vérifier que les cookies sont bien définis
        console.log('🍪 Vérification des cookies après inscription...')
        
        setTimeout(() => {
          // Vérifier les cookies avant redirection
          const accessToken = document.cookie.split(';').find(c => c.trim().startsWith('access_token='))
          if (accessToken) {
            console.log('✅ Cookie access_token trouvé après inscription, redirection vers /dashboard')
          } else {
            console.log('⚠️ Cookie access_token non trouvé après inscription, mais redirection quand même')
          }
          
          console.log('🔄 Exécution de la redirection après inscription: window.location.href = "/dashboard"')
          
          // Essayer plusieurs méthodes de redirection pour garantir la redirection
          try {
            // Méthode 1: href (recommandée)
            window.location.href = '/dashboard'
          } catch (error) {
            console.log('❌ Erreur redirection href après inscription, essai avec assign:', error)
            try {
              // Méthode 2: assign
              window.location.assign('/dashboard')
            } catch (error2) {
              console.log('❌ Erreur redirection assign après inscription, essai avec replace:', error2)
              // Méthode 3: replace (dernière chance)
              window.location.replace('/dashboard')
            }
          }
        }, 750) // Délai de 750ms pour s'assurer que les cookies sont définis
      } else {
        throw new Error(response.message || 'Erreur lors de l\'inscription')
      }
    } catch (err: any) {
      const errorMessage = err.message || getTranslation('auth.registration_error', 'Registration error')
      
      // Gestion spécifique des erreurs
      if (errorMessage.includes('email') && errorMessage.includes('utilisée')) {
        setError('email', { message: 'Cette adresse email est déjà utilisée' })
        authToast.showAuthError('Cette adresse email est déjà utilisée')
      } else if (errorMessage.includes('connexion internet') || errorMessage.includes('réseau')) {
        authToast.showNetworkError()
      } else if (errorMessage.includes('invalide') || errorMessage.includes('validation')) {
        authToast.showValidationError(['Vérifiez les informations saisies'])
      } else {
        authToast.showAuthError(errorMessage)
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-gray-50 flex items-center justify-center p-4'>
      <div className='w-full max-w-md'>
        {/* Logo et titre */}
        <div className='text-center mb-8'>
          <div className='inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4'>
            <User className='w-8 h-8 text-white' />
          </div>
          <h1 className='text-2xl font-bold text-gray-900 mb-2'>
            {getTranslation('auth.create_account', 'Create your account')}
          </h1>
          <p className='text-gray-600'>
            {getTranslation(
              'auth.join_publimatik',
              'Join Publimatik and start managing your marketing content effortlessly'
            )}
          </p>
        </div>

        {/* Formulaire */}
        <div className='bg-white rounded-2xl shadow-lg p-8'>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
            {/* Nom */}
            <div>
              <label
                htmlFor='name'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                {getTranslation('auth.name', 'Name')}
              </label>
              <div className='relative'>
                <User className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                <Input
                  {...register('name')}
                  type='text'
                  placeholder={getTranslation(
                    'auth.name_placeholder',
                    'Your full name'
                  )}
                  className='pl-11 h-12 rounded-lg border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                />
              </div>
              {errors.name && (
                <p className='mt-1 text-sm text-red-600'>{errors.name.message}</p>
              )}
            </div>

            {/* Entreprise */}
            <div>
              <label
                htmlFor='company'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                {getTranslation('auth.company', 'Company')}
              </label>
              <div className='relative'>
                <Building className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                <Input
                  {...register('company')}
                  type='text'
                  placeholder={getTranslation(
                    'auth.company_placeholder',
                    'Your company name'
                  )}
                  className='pl-11 h-12 rounded-lg border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                />
              </div>
              {errors.company && (
                <p className='mt-1 text-sm text-red-600'>
                  {errors.company.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor='email'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                {getTranslation('auth.email', 'Email')}
              </label>
              <div className='relative'>
                <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                <Input
                  {...register('email')}
                  type='email'
                  placeholder={getTranslation(
                    'auth.email_placeholder',
                    'your@email.com'
                  )}
                  className='pl-11 h-12 rounded-lg border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                />
              </div>
              {errors.email && (
                <p className='mt-1 text-sm text-red-600'>
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Langue */}
            <div>
              <label
                htmlFor='language'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                {getTranslation('auth.language_label', 'Preferred language')}
              </label>
              <div className='relative'>
                <Globe className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 z-10' />
                <Select
                  value={selectedLanguage}
                  onValueChange={(value: string) =>
                    setValue('language', value as 'fr' | 'en')
                  }
                >
                  <SelectTrigger className='pl-11 h-12 rounded-lg border-gray-200 focus:border-blue-500 focus:ring-blue-500'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='en'>
                      {getTranslation('auth.english', 'English')}
                    </SelectItem>
                    <SelectItem value='fr'>
                      {getTranslation('auth.french', 'Français')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {errors.language && (
                <p className='mt-1 text-sm text-red-600'>
                  {errors.language.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor='password'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                {getTranslation('auth.password', 'Password')}
              </label>
              <div className='relative'>
                <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                <Input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder={getTranslation(
                    'auth.password_placeholder',
                    'Enter your password'
                  )}
                  className='pl-11 pr-11 h-12 rounded-lg border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                />
                <button
                  type='button'
                  onClick={() => setShowPassword(!showPassword)}
                  className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600'
                >
                  {showPassword ? (
                    <EyeOff className='w-5 h-5' />
                  ) : (
                    <Eye className='w-5 h-5' />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className='mt-1 text-sm text-red-600'>
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor='confirmPassword'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                {getTranslation('auth.confirm_password', 'Confirm password')}
              </label>
              <div className='relative'>
                <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                <Input
                  {...register('confirmPassword')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder={getTranslation(
                    'auth.confirm_password_placeholder',
                    'Confirm your password'
                  )}
                  className='pl-11 pr-11 h-12 rounded-lg border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                />
                <button
                  type='button'
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600'
                >
                  {showConfirmPassword ? (
                    <EyeOff className='w-5 h-5' />
                  ) : (
                    <Eye className='w-5 h-5' />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className='mt-1 text-sm text-red-600'>
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Submit button */}
            <Button
              type='submit'
              disabled={isLoading}
              className='w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors'
            >
              {isLoading ? (
                <div className='flex items-center gap-2'>
                  <Loader2 className='w-5 h-5 animate-spin' />
                  {getTranslation('auth.creating_account', 'Creating account...')}
                </div>
              ) : (
                getTranslation('auth.create_account', 'Create account')
              )}
            </Button>

            {/* Sign in link */}
            <div className='text-center'>
              <span className='text-gray-600'>
                {getTranslation(
                  'auth.already_have_account',
                  'Already have an account?'
                )}{' '}
              </span>
              <Link
                href='/login'
                className='text-blue-600 hover:text-blue-700 font-semibold ml-1'
              >
                {getTranslation('auth.signin', 'Sign in')}
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
