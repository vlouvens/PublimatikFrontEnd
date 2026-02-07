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
import { toast } from '@/hooks/use-toast'
import { useI18n } from '@/components/providers/InternationalizationProvider'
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
  const { t, locale, setLocale } = useI18n()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      language: locale || 'en',
    },
  })

  const selectedLanguage = watch('language')

  const onSubmit = async (data: RegisterForm) => {
    try {
      setIsLoading(true)
      setError(null)

      // Mettre à jour la langue de l'interface
      if (data.language !== locale) {
        setLocale(data.language)
      }

      await authService.register({
        name: data.name,
        company: data.company,
        email: data.email,
        password: data.password,
        language: data.language,
      })

      toast({
        title: getTranslation(
          'auth.registration_success',
          'Registration successful'
        ),
        description: getTranslation(
          'auth.account_created_success',
          'Account created successfully'
        ),
      })

      router.replace('/dashboard')
    } catch (err: any) {
      setError(
        err.message ||
          getTranslation('auth.registration_error', 'Registration error')
      )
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
                  onValueChange={(value: 'fr' | 'en') =>
                    setValue('language', value)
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

            {/* Error message */}
            {error && (
              <div className='bg-red-50 border border-red-200 rounded-lg p-4'>
                <p className='text-sm text-red-600'>{error}</p>
              </div>
            )}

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
