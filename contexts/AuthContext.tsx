'use client'

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
} from 'react'
import { useRouter } from 'next/navigation'
import { AuthState, AuthAction, AuthUserDto } from '@/types/auth'
import authService from '@/services/authService'
import { toast } from '@/components/ui/use-toast'

// État initial
const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  token: null,
  refreshToken: null,
  isLoading: true,
  error: null,
}

// Reducer pour gérer les actions d'authentification
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      }

    case 'AUTH_SUCCESS':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token ?? null,
        refreshToken: action.payload.refreshToken ?? null,
        isLoading: false,
        error: null,
      }

    case 'AUTH_FAILURE':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        token: null,
        refreshToken: null,
        isLoading: false,
        error: action.payload,
      }

    case 'AUTH_LOGOUT':
      return {
        ...initialState,
        isLoading: false,
      }

    case 'AUTH_REFRESH_TOKEN':
      return {
        ...state,
        token: action.payload.token ?? null,
        refreshToken: action.payload.refreshToken ?? null,
        error: null,
      }

    case 'AUTH_RESET_ERROR':
      return {
        ...state,
        error: null,
      }

    default:
      return state
  }
}

// Interface pour le contexte
interface AuthContextType {
  state: AuthState
  login: (email: string, password: string) => Promise<void>
  register: (
    name: string,
    email: string,
    password: string,
    company?: string
  ) => Promise<void>
  logout: () => Promise<void>
  refreshToken: () => Promise<void>
  resetError: () => void
}

// Création du contexte
const AuthContext = createContext<AuthContextType | null>(null)

// Hook personnalisé pour utiliser l'authentification
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider')
  }
  return context
}

// Props du provider
interface AuthProviderProps {
  children: ReactNode
}

// Provider d'authentification
export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState)
  const router = useRouter()

  // Vérification de l'authentification au démarrage via cookies (Axios withCredentials)
  useEffect(() => {
    const checkAuth = async () => {
      dispatch({ type: 'AUTH_START' })
      try {
        const me = await authService.getProfile()
        if (me?.data) {
          dispatch({
            type: 'AUTH_SUCCESS',
            payload: {
              user: me.data as AuthUserDto,
              token: null,
              refreshToken: null,
            },
          })
        } else {
          dispatch({ type: 'AUTH_LOGOUT' })
        }
      } catch (error) {
        dispatch({ type: 'AUTH_LOGOUT' })
      }
    }
    checkAuth()
  }, [])

  // Fonction pour rafraîchir le token
  const handleRefreshToken = async () => {
    // L'intercepteur Axios gère déjà le refresh automatique.
    // Cette fonction déclenche simplement un ping de refresh côté serveur.
    try {
      await authService.getProfile()
    } catch {
      dispatch({ type: 'AUTH_LOGOUT' })
      toast({
        title: 'Session expirée',
        description: 'Veuillez vous reconnecter.',
        variant: 'destructive',
      })
    }
  }

  // Fonction de connexion
  const login = async (email: string, password: string): Promise<void> => {
    dispatch({ type: 'AUTH_START' })

    try {
      await authService.login(email, password)
      // Après succès, récupérer le profil depuis les cookies
      const me = await authService.getProfile()
      if (me?.data) {
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: {
            user: me.data as AuthUserDto,
            token: null,
            refreshToken: null,
          },
        })
        toast({
          title: 'Connexion réussie',
          description: `Bienvenue ${(me.data as AuthUserDto).name} !`,
        })
        // Redirection vers le dashboard après connexion réussie
        router.push('/dashboard')
      } else {
        throw new Error('Échec de la récupération du profil')
      }
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        'Une erreur est survenue lors de la connexion'
      dispatch({ type: 'AUTH_FAILURE', payload: msg })
      toast({
        title: 'Erreur de connexion',
        description: msg,
        variant: 'destructive',
      })
      throw error
    }
  }

  // Fonction d'inscription
  const register = async (
    name: string,
    email: string,
    password: string,
    company?: string
  ): Promise<void> => {
    dispatch({ type: 'AUTH_START' })

    try {
      await authService.register({ name, email, password, company })
      const me = await authService.getProfile()
      if (me?.data) {
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: {
            user: me.data as AuthUserDto,
            token: null,
            refreshToken: null,
          },
        })
        toast({
          title: 'Inscription réussie',
          description: `Bienvenue ${(me.data as AuthUserDto).name} !`,
        })
        // Redirection vers le dashboard après inscription réussie
        router.push('/dashboard')
      }
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "Une erreur est survenue lors de l'inscription"
      dispatch({ type: 'AUTH_FAILURE', payload: msg })
      toast({
        title: "Erreur d'inscription",
        description: msg,
        variant: 'destructive',
      })
      throw error
    }
  }

  // Fonction de déconnexion
  const logout = async (): Promise<void> => {
    try {
      await authService.logout()

      toast({
        title: 'Déconnexion',
        description: 'Vous avez été déconnecté avec succès.',
      })
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error)
    } finally {
      dispatch({ type: 'AUTH_LOGOUT' })
      // Redirection vers la racine (site vitrine)
      try {
        router.push('/')
      } catch {
        if (typeof window !== 'undefined') window.location.href = '/'
      }
    }
  }

  // Fonction pour réinitialiser l'erreur
  const resetError = (): void => {
    dispatch({ type: 'AUTH_RESET_ERROR' })
  }

  // Plus de gestion locale d'expiration: l'intercepteur Axios se charge des 401

  const contextValue: AuthContextType = {
    state,
    login,
    register,
    logout,
    refreshToken: handleRefreshToken,
    resetError,
  }

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  )
}
