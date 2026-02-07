'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Mail, Lock, User, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuthToast } from '@/hooks/use-auth-toast'
import api from '@/lib/axios'

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'L\'email est requis')
    .email('Adresse email invalide'),
  password: z
    .string()
    .min(1, 'Le mot de passe est requis'),
})

type LoginForm = z.infer<typeof loginSchema>

export function ModernLoginForm() {
  const router = useRouter()
  const authToast = useAuthToast()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  })

  const onSubmit = async (data: LoginForm) => {
    try {
      setIsLoading(true)

      // Appel à l'API d'authentification
      const response = await api.post('/api/auth/login', {
        email: data.email.trim().toLowerCase(),
        password: data.password,
      })

      if (response.data && (response.data.success || response.data.token)) {
        authToast.showLoginSuccess(
          response.data.user?.name || response.data.user?.email || 'utilisateur'
        )
        
        router.replace('/dashboard')
      } else {
        throw new Error('Réponse invalide du serveur')
      }
    } catch (err: any) {
      console.error('Erreur de connexion complète:', err)
      console.error('Status:', err?.response?.status)
      console.error('Response data:', err?.response?.data)
      console.error('Request URL:', err?.config?.url)
      console.error('Base URL:', err?.config?.baseURL)
      
      let errorMessage = 'Erreur lors de la connexion'
      
      // Gestion plus spécifique des erreurs réseau
      if (err.code === 'ECONNREFUSED' || err.message.includes('Network Error')) {
        errorMessage = 'Impossible de se connecter au serveur. Vérifiez que l\'API backend est démarrée.'
      } else if (err?.response?.status === 401) {
        errorMessage = 'Email ou mot de passe incorrect'
      } else if (err?.response?.status === 404) {
        errorMessage = 'Service de connexion non trouvé. Vérifiez la configuration de l\'API.'
      } else if (err?.response?.status === 500) {
        errorMessage = 'Erreur interne du serveur'
      } else if (err?.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err.message) {
        errorMessage = err.message
      }
      
      authToast.showAuthError(errorMessage)
      
      if (err?.response?.status === 401) {
        setError('email', { message: 'Vérifiez vos identifiants' })
        setError('password', { message: 'Vérifiez vos identifiants' })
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
          <h1 className='text-2xl font-bold text-gray-900 mb-2'>Bienvenue</h1>
          <p className='text-gray-600'>Connectez-vous à votre compte Publimatik</p>
        </div>

        {/* Formulaire */}
        <div className='bg-white rounded-xl shadow-lg p-8'>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
            {/* Email field */}
            <div>
              <label
                htmlFor='email'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                Adresse email
              </label>
              <div className='relative'>
                <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400' />
                <Input
                  id='email'
                  type='email'
                  autoComplete='email'
                  {...register('email')}
                  className={`pl-10 h-12 ${errors.email ? 'border-red-500' : ''}`}
                  placeholder='votre@email.com'
                />
              </div>
              {errors.email && (
                <p className='mt-1 text-sm text-red-600'>{errors.email.message}</p>
              )}
            </div>

            {/* Password field */}
            <div>
              <label
                htmlFor='password'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                Mot de passe
              </label>
              <div className='relative'>
                <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400' />
                <Input
                  id='password'
                  type={showPassword ? 'text' : 'password'}
                  autoComplete='current-password'
                  {...register('password')}
                  className={`pl-10 pr-10 h-12 ${errors.password ? 'border-red-500' : ''}`}
                  placeholder='••••••••'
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
                <p className='mt-1 text-sm text-red-600'>{errors.password.message}</p>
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
                  Connexion en cours...
                </div>
              ) : (
                'Se connecter'
              )}
            </Button>

            {/* Demo credentials */}
            <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
              <h3 className='text-sm font-medium text-blue-800 mb-2'>
                Compte de démonstration
              </h3>
              <div className='text-sm text-blue-700 space-y-1'>
                <p>Email: admin@publimatik.com</p>
                <p>Mot de passe: Admin123!</p>
                <p className='text-xs text-blue-600'>
                  (Autres mots de passe acceptés: admin123, admin123!)
                </p>
              </div>
            </div>

            {/* Sign up link */}
            <div className='text-center'>
              <span className='text-gray-600'>Nouveau sur Publimatik ? </span>
              <Link
                href='/register'
                className='text-blue-600 hover:text-blue-700 font-semibold'
              >
                Créer un compte
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
