import { signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'

interface UseLogoutOptions {
  callbackUrl?: string
  onSuccess?: () => void
  onError?: (error: Error) => void
}

export function useLogout(options: UseLogoutOptions = {}) {
  const router = useRouter()
  const { callbackUrl = '/', onSuccess, onError } = options

  const logout = async () => {
    try {
      await signOut({
        callbackUrl,
        redirect: false,
      })

      // Nettoyer le localStorage si nécessaire
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('tokenExpiry')
      }

      onSuccess?.()

      // Redirection manuelle si nécessaire
      if (callbackUrl) {
        router.push(callbackUrl)
      }
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error)
      onError?.(error as Error)
    }
  }

  return { logout }
}
