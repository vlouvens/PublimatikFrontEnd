'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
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

export function ModernLoginFormExpert() {
  const authToast = useAuthToast()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [globalError, setGlobalError] = useState<string | null>(null)
  const [debugLogs, setDebugLogs] = useState<string[]>([])

  const addDebugLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString()
    const logEntry = `[${timestamp}] ${message}`
    console.log(logEntry)
    setDebugLogs(prev => [...prev.slice(-10), logEntry])
  }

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
      setGlobalError(null)
      addDebugLog('🔄 Début de la connexion...')

      // Appel à l'API d'authentification
      addDebugLog(`📡 Envoi requête vers: ${api.defaults.baseURL}/api/auth/login`)
      const response = await api.post('/api/auth/login', {
        email: data.email.trim().toLowerCase(),
        password: data.password,
      })

      addDebugLog(`📡 Réponse reçue: status ${response.status}`)
      addDebugLog(`📋 Données: ${JSON.stringify(response.data, null, 2)}`)

      if (response.data && (response.data.success || response.data.token)) {
        addDebugLog('✅ Connexion réussie!')
        
        authToast.showLoginSuccess(
          response.data.user?.name || response.data.user?.email || 'utilisateur'
        )
        
        // Vérification immédiate des cookies
        addDebugLog('🍪 Vérification des cookies...')
        const cookies = document.cookie
        addDebugLog(`🍪 Cookies actuels: ${cookies}`)
        
        // Attendre et vérifier la création des cookies
        const checkCookiesAndRedirect = () => {
          addDebugLog('🔍 Recherche du token access_token...')
          const accessTokenCookie = document.cookie
            .split(';')
            .find(c => c.trim().startsWith('access_token='))
          
          if (accessTokenCookie) {
            const token = accessTokenCookie.split('=')[1]
            addDebugLog(`✅ Token trouvé: ${token.substring(0, 20)}...`)
            
            // Décoder et vérifier le token
            try {
              const payload = JSON.parse(atob(token.split('.')[1]))
              addDebugLog(`📋 Payload JWT: ${JSON.stringify(payload, null, 2)}`)
              
              const now = Math.floor(Date.now() / 1000)
              if (payload.exp && payload.exp > now) {
                addDebugLog(`✅ Token valide jusqu'au ${new Date(payload.exp * 1000).toLocaleString()}`)
              } else {
                addDebugLog(`❌ Token expiré le ${new Date(payload.exp * 1000).toLocaleString()}`)
              }
            } catch (e) {
              addDebugLog(`⚠️ Erreur décodage token: ${e.message}`)
            }
          } else {
            addDebugLog('⚠️ Token access_token non trouvé dans les cookies')
          }
          
          // REDIRECTION FORCÉE AVEC DIAGNOSTIC
          addDebugLog('🚀 DÉBUT DE LA REDIRECTION')
          addDebugLog(`📍 URL actuelle: ${window.location.href}`)
          addDebugLog(`📍 Pathname: ${window.location.pathname}`)
          
          // Tester différentes méthodes de redirection
          let redirectionSuccess = false
          
          try {
            addDebugLog('🔄 Tentative 1: window.location.href = "/dashboard"')
            window.location.href = '/dashboard'
            redirectionSuccess = true
            addDebugLog('✅ Redirection href lancée')
          } catch (error) {
            addDebugLog(`❌ Échec href: ${error.message}`)
            
            try {
              addDebugLog('🔄 Tentative 2: window.location.assign("/dashboard")')
              window.location.assign('/dashboard')
              redirectionSuccess = true
              addDebugLog('✅ Redirection assign lancée')
            } catch (error2) {
              addDebugLog(`❌ Échec assign: ${error2.message}`)
              
              try {
                addDebugLog('🔄 Tentative 3: window.location.replace("/dashboard")')
                window.location.replace('/dashboard')
                redirectionSuccess = true
                addDebugLog('✅ Redirection replace lancée')
              } catch (error3) {
                addDebugLog(`❌ Échec replace: ${error3.message}`)
                
                // Méthode de dernier recours
                addDebugLog('🔄 Tentative 4: window.open("/dashboard", "_self")')
                window.open('/dashboard', '_self')
                addDebugLog('✅ Redirection open lancée')
              }
            }
          }
          
          // Vérification après tentative
          setTimeout(() => {
            if (window.location.pathname !== '/dashboard') {
              addDebugLog('❌ REDIRECTION ÉCHEC - Still on: ' + window.location.pathname)
              addDebugLog('🆘 Redirection manuelle nécessaire')
              // Afficher une alerte à l'utilisateur
              alert('Redirection automatique échouée. Vous allez être redirigé manuellement.')
              window.location.href = '/dashboard'
            } else {
              addDebugLog('✅ REDIRECTION RÉUSSIE')
            }
          }, 1000)
        }
        
        // Délai pour permettre la définition des cookies
        addDebugLog('⏳ Attente 1000ms pour la définition des cookies...')
        setTimeout(checkCookiesAndRedirect, 1000)
        
      } else {
        addDebugLog('❌ Réponse invalide du serveur')
        throw new Error('Réponse invalide du serveur')
      }
    } catch (err: any) {
      addDebugLog(`❌ ERREUR: ${err.message}`)
      addDebugLog(`📋 Status: ${err?.response?.status}`)
      addDebugLog(`📋 Response: ${JSON.stringify(err?.response?.data, null, 2)}`)
      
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
        errorMessage = "Impossible de se connecter au serveur (port 5080). Vérifiez que l'API backend est démarrée."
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
      <div className='w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8'>
        {/* Formulaire de connexion */}
        <div className='w-full max-w-md mx-auto lg:mx-0'>
          <div className='text-center mb-8'>
            <div className='inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4'>
              <User className='w-8 h-8 text-white' />
            </div>
            <h1 className='text-3xl font-bold text-gray-900'>Connexion Expert</h1>
            <p className='text-gray-600'>
              Mode diagnostic pour résoudre les problèmes de redirection
            </p>
          </div>

          <div className='bg-white shadow-lg rounded-xl p-8'>
            {globalError && (
              <div className='mb-6 p-4 bg-red-50 border border-red-200 rounded-lg'>
                <div className='flex items-center gap-2'>
                  <div className='w-5 h-5 text-red-500'>⚠️</div>
                  <p className='text-sm text-red-700 font-medium'>Erreur de connexion</p>
                </div>
                <p className='text-sm text-red-600 mt-1'>{globalError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
              <div>
                <label htmlFor='email' className='block text-sm font-medium text-gray-700 mb-2'>
                  Adresse email
                </label>
                <div className='relative'>
                  <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400' />
                  <Input
                    id='email'
                    type='email'
                    placeholder='admin@publimatik.com'
                    className={`pl-10 ${errors.email ? 'border-red-500' : ''}`}
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className='mt-1 text-sm text-red-600'>{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor='password' className='block text-sm font-medium text-gray-700 mb-2'>
                  Mot de passe
                </label>
                <div className='relative'>
                  <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400' />
                  <Input
                    id='password'
                    type={showPassword ? 'text' : 'password'}
                    placeholder='admin123'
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

              <Button type='submit' className='w-full' disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                    Connexion en cours...
                  </>
                ) : (
                  'Se connecter'
                )}
              </Button>
            </form>

            <div className='mt-6 text-center'>
              <Link
                href='/register'
                className='text-sm text-blue-600 hover:text-blue-500 transition-colors'
              >
                Pas encore de compte ? Créer un compte
              </Link>
            </div>
          </div>
        </div>

        {/* Logs de diagnostic en temps réel */}
        <div className='w-full'>
          <div className='bg-gray-900 text-green-400 rounded-xl p-6 h-96 overflow-y-auto font-mono text-sm'>
            <h3 className='text-white font-bold mb-4'>🔧 Logs de Diagnostic Expert</h3>
            {debugLogs.length === 0 ? (
              <div className='text-gray-500'>En attente de la connexion...</div>
            ) : (
              debugLogs.map((log, index) => (
                <div key={index} className='mb-1'>
                  {log}
                </div>
              ))
            )}
          </div>
          
          <div className='mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4'>
            <h4 className='font-semibold text-blue-900 mb-2'>💡 Instructions Expert</h4>
            <ul className='text-sm text-blue-800 space-y-1'>
              <li>• Utilisez admin@publimatik.com / admin123</li>
              <li>• Surveillez les logs de diagnostic à droite</li>
              <li>• La redirection sera testée avec 4 méthodes</li>
              <li>• En cas d'échec, redirection manuelle sera proposée</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
