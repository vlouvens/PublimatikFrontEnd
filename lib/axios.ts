// Client Axios centralisé avec configuration port 5080 définitive
import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from 'axios'
import API_CONFIG from './api-config'

// Endpoints publics qui ne déclenchent pas de refresh
const AUTH_PUBLIC_ENDPOINTS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/logout',
  '/api/auth/refresh-token',
]

const isDev = () => process.env.NODE_ENV !== 'production'

/**
 * Détermine l'URL de base selon la configuration centralisée
 * Solution définitive pour le port 5080
 */
const determineBaseURL = (): string => {
  // Validation de la configuration
  if (!API_CONFIG.validate()) {
    console.error('❌ Configuration API invalide, utilisation du mode fallback')
    return '' // Fallback vers l'API locale
  }
  
  const baseUrl = API_CONFIG.API_BASE_URL
  
  console.log(`🔧 Configuration API activée:
  Mode: ${API_CONFIG.AUTH_MODE}
  Base URL: ${baseUrl}
  Backend: ${API_CONFIG.BACKEND_BASE_URL}`)
  
  return baseUrl
}

// Client Axios partagé avec configuration définitive
export const api: AxiosInstance = axios.create({
  baseURL: determineBaseURL(),
  withCredentials: true, // envoie les cookies HttpOnly
  timeout: API_CONFIG.TIMEOUT,
  headers: { 
    'Content-Type': 'application/json', 
    Accept: 'application/json',
    'X-API-Source': 'publimatik-frontend',
  },
})

// Déduplication du refresh
let isRefreshing = false
let refreshPromise: Promise<any> | null = null
const queuedRequests: Array<(tokenRefreshed: boolean) => void> = []

const enqueue = (cb: (tokenRefreshed: boolean) => void) => {
  queuedRequests.push(cb)
}

const flushQueue = (succeeded: boolean) => {
  while (queuedRequests.length) {
    const cb = queuedRequests.shift()!
    try {
      cb(succeeded)
    } catch {
      // ignore
    }
  }
}

const dlog = (...args: any[]) => {
  if (isDev()) {
    // eslint-disable-next-line no-console
    console.debug('[axios]', ...args)
  }
}

// Request interceptor
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  dlog('➡️', config.method?.toUpperCase(), config.url)
  return config
})

// Response interceptor pour 401
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean
    }

    const status = error.response?.status
    const url = originalRequest?.url || ''

    const isAuthPublic = AUTH_PUBLIC_ENDPOINTS.some(e => url.includes(e))
    if (status === 401 && !originalRequest._retry && !isAuthPublic) {
      originalRequest._retry = true

      if (!isRefreshing) {
        isRefreshing = true
        refreshPromise = api
          .post('/api/auth/refresh-token', {
            token: null,
            refreshToken: null,
          })
          .then((res: AxiosResponse) => {
            dlog('🔄 Token refresh OK')
            flushQueue(true)
            return res
          })
          .catch((err: AxiosError) => {
            dlog('🔄 Token refresh FAILED', err?.response?.status)
            flushQueue(false)
            throw err
          })
          .finally(() => {
            isRefreshing = false
            refreshPromise = null
          })
      }

      return new Promise((resolve, reject) => {
        enqueue(succeeded => {
          if (succeeded) {
            resolve(api(originalRequest))
          } else {
            reject(error)
          }
        })

        if (refreshPromise) void refreshPromise
      })
    }

    return Promise.reject(error)
  }
)

export default api
