import { useState, useCallback, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import {
  LoginFormData,
  RegisterFormData,
  loginSchema,
  registerSchema,
  loginRateLimit,
  registerRateLimit,
} from '@/lib/validation'
import type { AxiosError } from 'axios'
import { toast } from '@/components/ui/use-toast'

interface UseAuthFormReturn {
  // États
  isLoading: boolean
  error: string | null

  // Actions
  handleLogin: (data: LoginFormData) => Promise<boolean>
  handleRegister: (data: RegisterFormData) => Promise<boolean>
  handleLogout: () => Promise<void>
  clearError: () => void

  // Rate limiting
  canAttemptLogin: boolean
  canAttemptRegister: boolean
  loginTimeRemaining: number
  registerTimeRemaining: number
}

export function useAuthForm(): UseAuthFormReturn {
  const { login, register, logout, state } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [canAttemptLogin, setCanAttemptLogin] = useState(true)
  const [canAttemptRegister, setCanAttemptRegister] = useState(true)
  const [loginTimeRemaining, setLoginTimeRemaining] = useState(0)
  const [registerTimeRemaining, setRegisterTimeRemaining] = useState(0)

  // Vérification du rate limiting
  useEffect(() => {
    const checkRateLimits = () => {
      const userIP = 'client' // En production, utiliser une vraie identification

      setCanAttemptLogin(loginRateLimit.canAttempt(userIP))
      setCanAttemptRegister(registerRateLimit.canAttempt(userIP))
      setLoginTimeRemaining(loginRateLimit.getRemainingTime(userIP))
      setRegisterTimeRemaining(registerRateLimit.getRemainingTime(userIP))
    }

    checkRateLimits()
    const interval = setInterval(checkRateLimits, 1000)

    return () => clearInterval(interval)
  }, [])

  // Gestion de la connexion avec validation et sécurité
  const handleLogin = useCallback(
    async (data: LoginFormData): Promise<boolean> => {
      setError(null)

      // Vérification du rate limiting
      const userIP = 'client'
      if (!loginRateLimit.canAttempt(userIP)) {
        const timeRemaining = Math.ceil(
          loginRateLimit.getRemainingTime(userIP) / 1000 / 60
        )
        setError(`Trop de tentatives. Réessayez dans ${timeRemaining} minutes.`)
        return false
      }

      try {
        setIsLoading(true)

        // Validation côté client
        const validatedData = loginSchema.parse(data)

        // Tentative de connexion
        await login(validatedData.email, validatedData.password)

        return true
      } catch (error) {
        // Enregistrer la tentative pour le rate limiting
        loginRateLimit.recordAttempt(userIP)
        setCanAttemptLogin(loginRateLimit.canAttempt(userIP))

        let errorMessage = 'Une erreur est survenue lors de la connexion'

        const axiosError = error as AxiosError<any>
        if (axiosError?.response) {
          const status = axiosError.response.status
          const payload: any = axiosError.response.data
          const backendMessage =
            payload?.message || payload?.error || axiosError.message
          switch (status) {
            case 401:
              errorMessage = 'Email ou mot de passe incorrect'
              break
            case 423:
              errorMessage =
                'Compte temporairement verrouillé. Contactez le support.'
              break
            case 429:
              errorMessage =
                'Trop de tentatives. Veuillez patienter avant de réessayer.'
              break
            case 400:
              if (payload?.errors) {
                const errs = payload.errors as Record<string, string[]>
                const firstList = Object.values(errs)[0]
                const firstError = Array.isArray(firstList)
                  ? firstList[0]
                  : undefined
                errorMessage = firstError || backendMessage
              } else {
                errorMessage = backendMessage
              }
              break
            default:
              errorMessage = backendMessage || errorMessage
          }
        } else if (error instanceof Error) {
          errorMessage = error.message
        }

        setError(errorMessage)

        toast({
          title: 'Erreur de connexion',
          description: errorMessage,
          variant: 'destructive',
        })

        return false
      } finally {
        setIsLoading(false)
      }
    },
    [login]
  )

  // Gestion de l'inscription avec validation et sécurité
  const handleRegister = useCallback(
    async (data: RegisterFormData): Promise<boolean> => {
      setError(null)

      // Vérification du rate limiting
      const userIP = 'client'
      if (!registerRateLimit.canAttempt(userIP)) {
        const timeRemaining = Math.ceil(
          registerRateLimit.getRemainingTime(userIP) / 1000 / 60
        )
        setError(
          `Trop de tentatives d'inscription. Réessayez dans ${timeRemaining} minutes.`
        )
        return false
      }

      try {
        setIsLoading(true)

        // Validation côté client
        const validatedData = registerSchema.parse(data)

        // Tentative d'inscription
        await register(
          validatedData.name,
          validatedData.email,
          validatedData.password,
          validatedData.company || undefined
        )

        return true
      } catch (error) {
        // Enregistrer la tentative pour le rate limiting
        registerRateLimit.recordAttempt(userIP)
        setCanAttemptRegister(registerRateLimit.canAttempt(userIP))

        let errorMessage = "Une erreur est survenue lors de l'inscription"

        const axiosError = error as AxiosError<any>
        if (axiosError?.response) {
          const status = axiosError.response.status
          const payload: any = axiosError.response.data
          const backendMessage =
            payload?.message || payload?.error || axiosError.message
          switch (status) {
            case 409:
              errorMessage = 'Cette adresse email est déjà utilisée'
              break
            case 429:
              errorMessage =
                'Trop de tentatives. Veuillez patienter avant de réessayer.'
              break
            case 400:
              if (payload?.errors) {
                const errs = payload.errors as Record<string, string[]>
                const firstList = Object.values(errs)[0]
                const firstError = Array.isArray(firstList)
                  ? firstList[0]
                  : undefined
                errorMessage = firstError || backendMessage
              } else {
                errorMessage = backendMessage
              }
              break
            default:
              errorMessage = backendMessage || errorMessage
          }
        } else if (error instanceof Error) {
          errorMessage = error.message
        }

        setError(errorMessage)

        toast({
          title: "Erreur d'inscription",
          description: errorMessage,
          variant: 'destructive',
        })

        return false
      } finally {
        setIsLoading(false)
      }
    },
    [register]
  )

  // Gestion de la déconnexion
  const handleLogout = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true)
      await logout()
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error)
      toast({
        title: 'Erreur',
        description: 'Une erreur est survenue lors de la déconnexion',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }, [logout])

  // Fonction pour effacer les erreurs
  const clearError = useCallback((): void => {
    setError(null)
  }, [])

  // Synchroniser l'état de chargement avec le contexte d'authentification
  useEffect(() => {
    if (state.isLoading !== isLoading && !isLoading) {
      setIsLoading(state.isLoading)
    }
  }, [state.isLoading, isLoading])

  return {
    isLoading: isLoading || state.isLoading,
    error: error || state.error,
    handleLogin,
    handleRegister,
    handleLogout,
    clearError,
    canAttemptLogin,
    canAttemptRegister,
    loginTimeRemaining,
    registerTimeRemaining,
  }
}

// Hook pour les informations d'utilisateur authentifié
export function useAuthUser() {
  const { state } = useAuth()

  return {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    hasRole: (role: string) => state.user?.role === role,
    isAdmin: () => ['Admin', 'SuperAdmin'].includes(state.user?.role || ''),
    isSuperAdmin: () => state.user?.role === 'SuperAdmin',
  }
}

// Hook pour la protection des routes
export function useAuthGuard(requiredRole?: string) {
  const { state } = useAuth()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    setIsChecking(true)

    if (state.isLoading) {
      return
    }

    if (!state.isAuthenticated) {
      setIsAuthorized(false)
      setIsChecking(false)
      return
    }

    if (!requiredRole) {
      setIsAuthorized(true)
      setIsChecking(false)
      return
    }

    const userRole = state.user?.role
    const hasPermission =
      userRole === requiredRole ||
      (requiredRole === 'Admin' && userRole === 'SuperAdmin')

    setIsAuthorized(hasPermission)
    setIsChecking(false)
  }, [state.isAuthenticated, state.isLoading, state.user?.role, requiredRole])

  return {
    isAuthenticated: state.isAuthenticated,
    isAuthorized,
    isChecking: isChecking || state.isLoading,
    user: state.user,
  }
}
