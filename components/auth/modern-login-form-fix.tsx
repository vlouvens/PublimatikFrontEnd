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
    .min(1, "L'email est requis")
    .email('Adresse email invalide'),
  password: z.string().min(1, 'Le mot de passe est requis'),
})

type LoginForm = z.infer<typeof loginSchema>

export function ModernLoginFormFix() {
  const router = useRouter()
  const authToast = useAuthToast()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [globalError, setGlobalError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  })

  const forceRedirection = () => {
    console.log('🚀 REDIRECTION FORCÉE IMMÉDIATE')
    
    // Méthode 1: Next.js Router (recommandé)
    try {
      console.log('🔄 Tentative router.push("/dashboard")')
      router.push('/dashboard')
      return
    } catch (error) {
      console.log('❌ Router.push échoué:', error)
    }
    
    // Méthode 2: Redirection window
    try {
      console.log('🔄 Tentative window.location.href')
      window.location.href = '/dashboard'
      return
    } catch (error) {
      console.log('❌ window.location.href échoué:', error)
    }
    
    // Méthode 3: window.location.replace
    try {
      console.log('🔄 Tentative window.location.replace')
      window.location.replace('/dashboard')
      return
    } catch (error) {
      console.log('❌ window.location.replace échoué:', error)
    }
    
    // Méthode 4: window.open
    try {
      console.log('🔄 Tentative window.open')
      window.open('/dashboard', '_self')
    } catch (error) {
      console.log('❌ Toutes les méthodes de redirection ont échoué')
    }
  }

  const onSubmit = async (data: LoginForm) => {
    try {
      setIsLoading(true)
      setGlobalError(null)

      console.log('🔄 Début de la connexion...')
      const response = await api.post('/api/auth/login', {
        email: data.email.trim().toLowerCase(),
        password: data.password,
      })

      console.log('✅ Réponse reçue:', response.status, response.data)

      if (response.data && (response.data.success || response.data.token)) {
        console.log('✅ Connexion réussie!')
        
        // Afficher le toast de succès
        authToast.showLoginSuccess(
          response.data.user?.name || response.data.user?.email || 'utilisateur'
        )
        
        console.log('🚀 REDIRECTION IMMÉDIATE - PAS D\'ATTENTE')
        
        // REDIRECTION IMMÉDIATE - SOLUTION 1: Router Next.js
        try {
          router.push('/dashboard')
          console.log('✅ router.push() exécuté')
        } catch (routerError) {
          console.log('❌ router.push() échoué, fallback sur window.location')
          // SOLUTION 2: Fallback immédiat
          window.location.href = '/dashboard'
        }
        
        // SOLUTION 3: Double sécurité avec délai minimal
        setTimeout(() => {
          if (window.location.pathname !== '/dashboard') {
            console.log('⚠️ Redirection pas encore effectuée, force manuelle')
            forceRedirection()
          }
        }, 100) // Délai minimal de 100ms
        
      } else {
        throw new Error('Réponse invalide du serveur')
      }
    } catch (err: any) {
      console.error('❌ Erreur:', err)
      
      let errorMessage = 'Erreur lors de la connexion'
      
      if (err?.response?.data?.error) {
        errorMessage = err.response.data.error
      } else if (err?.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err?.response?.status === 401) {
        errorMessage = 'Email ou mot de passe incorrect'
      } else if (err?.response?.status === 404) {
        errorMessage = 'Service de connexion non trouvé'
      } else if (err?.response?.status === 500) {
        errorMessage = 'Erreur interne du serveur'
      } else if (err.code === 'ECONNREFUSED') {
        errorMessage = "Impossible de se connecter au serveur (port 5080)"
      } else if (err.message) {
        errorMessage = err.message
      }
      
      authToast.showAuthError(errorMessage)
      setGlobalError(errorMessage)
      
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
        <div className='text-center mb-8'>
          <div className='inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-full mb-4'>
            <User className='w-8 h-8 text-white' />
          </div>
          <h1 className='text-3xl font-bold text-gray-900'>Connexion FIX</h1>
          <p className='text-gray-600'>
            Version corrigée avec redirection immédiate
          </p>
          <div className='mt-2 p-2 bg-green-50 border border-green-200 rounded text-sm text-green-700'>
            ✅ Redirection immédiate activée (router.push + window.location)
          </div>
        </div>

        <div className='bg-white shadow-lg rounded-xl p-8'>
          {globalError && (
            <div className='mb-6 p-4 bg-red-50 border border-red-200 rounded-lg'>
              <div className='flex items-center gap-2'>
                <div className='w-5 h-5 text-red-500'>⚠️</div>
                <p className='text-sm text-red-700 font-medium'>
                  Erreur de connexion
                </p>
              </div>
              <p className='text-sm text-red-600 mt-1'>{globalError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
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
                  placeholder='admin@publimatik.com'
                  defaultValue='admin@publimatik.com'
                  className={`pl-10 ${errors.email ? 'border-red-500' : ''}`}
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p className='mt-1 text-sm text-red-600'>{errors.email.message}</p>
              )}
            </div>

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
                  placeholder='admin123'
                  defaultValue='admin123'
                  className={`pl-10 pr-10 ${errors.password ? 'border-red-500' : ''}`}
                  {...register('password')}
                />
                <button
                  type='button'
                  onClick={() => setShowPassword(!showPassword)}
                  className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600'
                >
                  {showPassword ? <EyeOff className='w-5 h-5' /> : <Eye className='w-5 h-5' />}
                </button>
              </div>
              {errors.password && (
                <p className='mt-1 text-sm text-red-600'>{errors.password.message}</p>
              )}
            </div>

            <Button type='submit' className='w-full bg-green-600 hover:bg-green-700' disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                  Connexion et redirection...
                </>
              ) : (
                'Se connecter (FIX)'
              )}
            </Button>
          </form>

          <div className='mt-6 space-y-4'>
            <div className='text-center'>
              <Link
                href='/register'
                className='text-sm text-blue-600 hover:text-blue-500 transition-colors'
              >
                Pas encore de compte ? Créer un compte
              </Link>
            </div>
            
            {/* Bouton de test de redirection */}
            <div className='pt-4 border-t border-gray-200'>
              <Button
                type='button'
                variant='outline'
                onClick={forceRedirection}
                className='w-full text-green-600 border-green-600 hover:bg-green-50'
              >
                🚀 Tester la redirection maintenant
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
