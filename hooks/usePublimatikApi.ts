/**
 * Hook React pour l'intégration sécurisée avec l'API Publimatik
 * Gestion d'état, cache, rate limiting et retry logic
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import publimatikApi, { PublimatikApiError } from '@/lib/publimatik-api'
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  PostDto,
  CreatePostRequest,
  PostsQueryParams,
  PagedPostsResponse,
  FeatureAccessResponse,
  SubscriptionStatusResponse,
} from '@/types/auth'

// Types pour les hooks
interface ApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

interface UseApiOptions {
  immediate?: boolean
  onSuccess?: (data: any) => void
  onError?: (error: PublimatikApiError) => void
  showToast?: boolean
  retryOnError?: boolean
  maxRetries?: number
}

// Cache simple pour éviter les requêtes redondantes
const cache = new Map<string, { data: any; timestamp: number; ttl: number }>()

const CACHE_TTL = {
  default: 5 * 60 * 1000, // 5 minutes
  profile: 10 * 60 * 1000, // 10 minutes
  subscription: 15 * 60 * 1000, // 15 minutes
  posts: 2 * 60 * 1000, // 2 minutes
} as const

/**
 * Hook générique pour les appels API avec gestion d'état
 */
export function useApi<T = any>(
  key: string,
  apiCall: () => Promise<T>,
  options: UseApiOptions = {}
) {
  const {
    immediate = false,
    onSuccess,
    onError,
    showToast = true,
    retryOnError = true,
    maxRetries = 3,
  } = options

  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  })

  const retryCount = useRef(0)
  const isUnmounted = useRef(false)

  // Fonction pour récupérer depuis le cache
  const getCachedData = useCallback((cacheKey: string) => {
    const cached = cache.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data
    }
    return null
  }, [])

  // Fonction pour mettre en cache
  const setCachedData = useCallback(
    (cacheKey: string, data: T, ttl = CACHE_TTL.default) => {
      cache.set(cacheKey, {
        data,
        timestamp: Date.now(),
        ttl,
      })
    },
    []
  )

  const execute = useCallback(async () => {
    if (isUnmounted.current) return

    // Vérifier le cache d'abord
    const cachedData = getCachedData(key)
    if (cachedData) {
      setState({
        data: cachedData,
        loading: false,
        error: null,
      })
      return cachedData
    }

    setState(prev => ({ ...prev, loading: true, error: null }))

    try {
      const result = await apiCall()

      if (!isUnmounted.current) {
        setState({
          data: result,
          loading: false,
          error: null,
        })

        // Mettre en cache le résultat
        setCachedData(key, result)

        // Reset retry count on success
        retryCount.current = 0

        onSuccess?.(result)

        if (showToast) {
          toast.success('Opération réussie')
        }
      }

      return result
    } catch (error) {
      if (!isUnmounted.current) {
        const apiError = error as PublimatikApiError
        const errorMessage =
          apiError.message || 'Une erreur est survenue lors de la requête'

        setState({
          data: null,
          loading: false,
          error: errorMessage,
        })

        // Retry logic pour les erreurs récupérables
        if (
          retryOnError &&
          retryCount.current < maxRetries &&
          apiError.code !== 'AUTH_002' && // Token invalide
          apiError.code !== 'AUTH_003' && // Token expiré
          apiError.status >= 500
        ) {
          retryCount.current++
          const delay = Math.min(1000 * Math.pow(2, retryCount.current), 10000)

          setTimeout(() => {
            if (!isUnmounted.current) {
              execute()
            }
          }, delay)

          return
        }

        onError?.(apiError)

        if (showToast) {
          toast.error(errorMessage)
        }
      }
    }
  }, [
    key,
    apiCall,
    getCachedData,
    setCachedData,
    onSuccess,
    onError,
    showToast,
    retryOnError,
    maxRetries,
  ])

  useEffect(() => {
    if (immediate) {
      execute()
    }

    return () => {
      isUnmounted.current = true
    }
  }, [immediate, execute])

  return {
    ...state,
    execute,
    refetch: execute,
  }
}

/**
 * Hook pour l'authentification
 */
export function useAuth() {
  const router = useRouter()
  const [user, setUser] = useState<AuthResponse['user'] | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const login = useCallback(
    async (credentials: LoginRequest) => {
      try {
        const response = await publimatikApi.login(credentials)
        setUser(response.user || null)
        setIsAuthenticated(true)
        toast.success('Connexion réussie')
        router.push('/dashboard')
        return response
      } catch (error) {
        const apiError = error as PublimatikApiError
        toast.error(apiError.message || 'Erreur de connexion')
        throw error
      }
    },
    [router]
  )

  const register = useCallback(
    async (userData: RegisterRequest) => {
      try {
        const response = await publimatikApi.register(userData)
        setUser(response.user || null)
        setIsAuthenticated(true)
        toast.success('Compte créé avec succès')
        router.push('/dashboard')
        return response
      } catch (error) {
        const apiError = error as PublimatikApiError
        toast.error(apiError.message || 'Erreur lors de la création du compte')
        throw error
      }
    },
    [router]
  )

  const logout = useCallback(async () => {
    try {
      // Utiliser la déconnexion sécurisée complète
      await publimatikApi.secureLogout()

      // Ces états seront réinitialisés par le rechargement de page
      // mais on les met à jour quand même pour la cohérence
      setUser(null)
      setIsAuthenticated(false)
      cache.clear()
    } catch (error) {
      console.error('Erreur lors de la déconnexion sécurisée:', error)

      // En cas d'erreur critique, forcer une déconnexion d'urgence
      const { secureLogout } = await import('@/lib/secure-logout')
      await secureLogout({
        redirectTo: '/login',
        showMessage: true,
        message: "Déconnexion d'urgence...",
        forceReload: true,
      })
    }
  }, [])

  // Nouveau: fonction de déconnexion rapide (sans nettoyage complet)
  const quickLogout = useCallback(async () => {
    try {
      await publimatikApi.logout()
      setUser(null)
      setIsAuthenticated(false)
      cache.clear()
      toast.success('Déconnexion réussie')
      router.push('/login')
    } catch (error) {
      // Forcer la déconnexion même en cas d'erreur
      setUser(null)
      setIsAuthenticated(false)
      cache.clear()
      router.push('/login')
    }
  }, [router])

  return {
    user,
    isAuthenticated,
    login,
    register,
    logout, // Déconnexion sécurisée complète
    quickLogout, // Déconnexion rapide sans nettoyage complet
  }
}

/**
 * Hook pour la gestion des posts
 */
export function usePosts(params?: PostsQueryParams) {
  return useApi(
    `posts-${JSON.stringify(params)}`,
    () => publimatikApi.getPosts(params),
    {
      immediate: true,
      showToast: false,
    }
  )
}

/**
 * Hook pour créer un post
 */
export function useCreatePost() {
  const [loading, setLoading] = useState(false)

  const createPost = useCallback(async (postData: CreatePostRequest) => {
    setLoading(true)
    try {
      // Vérifier les quotas avant de créer le post
      const canCreate = await publimatikApi.canUseFeature('create_post')

      if (!canCreate.canUse) {
        throw new PublimatikApiError({
          code: 'PLAN_001',
          message: `Quota dépassé. Plan requis: ${canCreate.requiredPlan}`,
          timestamp: new Date().toISOString(),
          requestId: Date.now().toString(),
        })
      }

      const result = await publimatikApi.createPost(postData)

      // Invalider le cache des posts
      cache.forEach((_, key) => {
        if (key.startsWith('posts-')) {
          cache.delete(key)
        }
      })

      toast.success('Post créé avec succès')
      return result
    } catch (error) {
      const apiError = error as PublimatikApiError
      toast.error(apiError.message || 'Erreur lors de la création du post')
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    createPost,
    loading,
  }
}

/**
 * Hook pour l'upload de fichiers avec gestion du progress
 */
export function useFileUpload() {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  const uploadFile = useCallback(
    async (
      file: File,
      description?: string,
      tags?: string[],
      category?: string
    ) => {
      setUploading(true)
      setProgress(0)

      try {
        // Vérifier les quotas d'upload
        const canUpload = await publimatikApi.canUseFeature('upload_media')

        if (!canUpload.canUse) {
          throw new PublimatikApiError({
            code: 'PLAN_002',
            message: `Limite d'upload atteinte. Plan requis: ${canUpload.requiredPlan}`,
            timestamp: new Date().toISOString(),
            requestId: Date.now().toString(),
          })
        }

        // Simuler le progress (à améliorer avec une vraie API de progress)
        const progressInterval = setInterval(() => {
          setProgress(prev => Math.min(prev + 10, 90))
        }, 100)

        const result = await publimatikApi.uploadFile(
          file,
          description,
          tags,
          category
        )

        clearInterval(progressInterval)
        setProgress(100)

        toast.success('Fichier uploadé avec succès')
        return result
      } catch (error) {
        const apiError = error as PublimatikApiError
        toast.error(apiError.message || "Erreur lors de l'upload")
        throw error
      } finally {
        setUploading(false)
        setTimeout(() => setProgress(0), 1000)
      }
    },
    []
  )

  return {
    uploadFile,
    uploading,
    progress,
  }
}

/**
 * Hook pour le statut d'abonnement
 */
export function useSubscription() {
  return useApi(
    'subscription-status',
    () => publimatikApi.getSubscriptionStatus(),
    {
      immediate: true,
      showToast: false,
    }
  )
}

/**
 * Hook pour vérifier l'accès à une fonctionnalité
 */
export function useFeatureAccess(featureName: string) {
  return useApi(
    `feature-${featureName}`,
    () => publimatikApi.canUseFeature(featureName),
    {
      immediate: true,
      showToast: false,
    }
  )
}

/**
 * Hook pour les analytics
 */
export function useAnalytics(params?: any) {
  return useApi(
    `analytics-${JSON.stringify(params)}`,
    () => publimatikApi.getAnalyticsDashboard(params),
    {
      immediate: true,
      showToast: false,
    }
  )
}

/**
 * Hook pour la validation du rate limiting côté client
 */
export function useRateLimit() {
  const checkRateLimit = useCallback(
    (endpoint: string, method: string): boolean => {
      return publimatikApi.canMakeRequest(endpoint, method)
    },
    []
  )

  const recordRequest = useCallback(
    (endpoint: string, method: string): void => {
      publimatikApi.recordRequest(endpoint, method)
    },
    []
  )

  return {
    checkRateLimit,
    recordRequest,
  }
}

/**
 * Hook pour nettoyer le cache
 */
export function useCache() {
  const clearCache = useCallback((pattern?: string) => {
    if (pattern) {
      cache.forEach((_, key) => {
        if (key.includes(pattern)) {
          cache.delete(key)
        }
      })
    } else {
      cache.clear()
    }
  }, [])

  const getCacheSize = useCallback(() => cache.size, [])

  return {
    clearCache,
    getCacheSize,
  }
}

/**
 * Hook pour la configuration de l'environnement API
 */
export function useApiConfig() {
  const setEnvironment = useCallback(
    (env: 'development' | 'staging' | 'production') => {
      publimatikApi.setEnvironment(env)
      // Nettoyer le cache lors du changement d'environnement
      cache.clear()
      toast.info(`Environnement API changé vers: ${env}`)
    },
    []
  )

  return {
    setEnvironment,
  }
}
