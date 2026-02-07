import { useQuery, useMutation, useQueryClient } from 'react-query'
import api from '@/lib/axios'
import type { AxiosError, AxiosResponse } from 'axios'
import { AuthUserDto, LoginRequest, RegisterRequest } from '@/types/auth'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

// Types pour les autres entités (à adapter selon l'API backend)
export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  plan: 'free' | 'premium' | 'enterprise'
  isActive: boolean
  createdAt: string
}

export interface Post {
  id: string
  title: string
  content: string
  scheduledDate: string
  channel: string
  status: 'draft' | 'scheduled' | 'published'
  userId: string
  createdAt: string
  updatedAt: string
}

export interface IdeaGeneration {
  id: string
  content: string
  category: string
  keywords: string[]
  generatedAt: string
}

export interface SubscriptionStatus {
  plan: string
  status: 'active' | 'inactive' | 'canceled'
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
}

export interface DashboardStats {
  totalPosts: number
  scheduledPosts: number
  publishedPosts: number
  ideasGenerated: number
  engagementRate: number
}

// Helper pour extraire la charge utile (data ou data.data)
function unwrap<T = any>(resp: AxiosResponse<any, any>): T {
  const payload = resp.data
  return (
    payload && typeof payload === 'object' && 'data' in payload
      ? (payload as any).data
      : payload
  ) as T
}

// Hook pour l'authentification avec le nouveau contexte
export function useAuthHook() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { login, register, logout } = useAuth()

  const loginMutation = useMutation(
    ({ email, password }: LoginRequest) => login(email, password),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('user')
        router.push('/dashboard')
      },
      onError: (error: AxiosError<any>) => {
        console.error('Erreur de connexion:', error.message)
      },
    }
  )

  const registerMutation = useMutation(
    ({ name, email, password, company }: RegisterRequest) =>
      register(name, email, password, company),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('user')
        router.push('/dashboard')
      },
      onError: (error: AxiosError<any>) => {
        console.error("Erreur d'inscription:", error.message)
      },
    }
  )

  const logoutMutation = useMutation(() => logout(), {
    onSuccess: () => {
      queryClient.clear()
      router.push('/login')
    },
  })

  return {
    login: loginMutation,
    register: registerMutation,
    logout: logoutMutation,
  }
}

// Hook pour les utilisateurs
export function useUser() {
  return useQuery<AuthUserDto, AxiosError>(
    'user',
    () => api.get('/api/users/profile').then(res => unwrap<AuthUserDto>(res)),
    {
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )
}

// Hook pour les posts
export function usePosts() {
  return useQuery<Post[], AxiosError>(
    'posts',
    () => api.get('/api/posts').then(res => unwrap<Post[]>(res)),
    {
      staleTime: 2 * 60 * 1000, // 2 minutes
    }
  )
}

export function useCreatePost() {
  const queryClient = useQueryClient()

  return useMutation<
    Post,
    AxiosError,
    Omit<Post, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  >(
    postData => api.post('/api/posts', postData).then(res => unwrap<Post>(res)),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('posts')
      },
    }
  )
}

export function useUpdatePost() {
  const queryClient = useQueryClient()

  return useMutation<Post, AxiosError, { id: string; data: Partial<Post> }>(
    ({ id, data }) =>
      api.put(`/api/posts/${id}`, data).then(res => unwrap<Post>(res)),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('posts')
      },
    }
  )
}

export function useDeletePost() {
  const queryClient = useQueryClient()

  return useMutation<void, AxiosError, string>(
    id => api.delete(`/api/posts/${id}`).then(() => undefined),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('posts')
      },
    }
  )
}

// Hook pour la génération d'idées
export function useGenerateIdeas() {
  return useMutation<
    IdeaGeneration[],
    AxiosError,
    { topic: string; count?: number }
  >(({ topic, count = 5 }) =>
    api
      .post('/api/ideas/generate', { topic, count })
      .then(res => unwrap<IdeaGeneration[]>(res))
  )
}

// Hook pour les statistiques du tableau de bord
export function useDashboardStats() {
  return useQuery<DashboardStats, AxiosError>(
    'dashboard-stats',
    () =>
      api.get('/api/dashboard/stats').then(res => unwrap<DashboardStats>(res)),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )
}

// Hook pour l'abonnement
export function useSubscription() {
  return useQuery<SubscriptionStatus, AxiosError>(
    'subscription',
    () =>
      api
        .get('/api/subscription/status')
        .then(res => unwrap<SubscriptionStatus>(res)),
    {
      staleTime: 10 * 60 * 1000, // 10 minutes
    }
  )
}

export function useUpgradeSubscription() {
  const queryClient = useQueryClient()

  return useMutation<
    SubscriptionStatus,
    AxiosError,
    { plan: string; paymentMethod: string }
  >(
    data =>
      api
        .post('/api/subscription/upgrade', data)
        .then(res => unwrap<SubscriptionStatus>(res)),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('subscription')
      },
    }
  )
}

export function useCancelSubscription() {
  const queryClient = useQueryClient()

  return useMutation<SubscriptionStatus, AxiosError>(
    () =>
      api
        .post('/api/subscription/cancel', {})
        .then(res => unwrap<SubscriptionStatus>(res)),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('subscription')
      },
    }
  )
}
