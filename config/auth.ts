// Configuration centralisée Auth / API
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.API_BASE_URL ||
  'http://localhost:5001'
).replace(/\/$/, '')

export const ENDPOINTS = {
  auth: {
    login: '/api/auth/login',
    logout: '/api/auth/logout',
    register: '/api/auth/register',
    refresh: '/api/auth/refresh-token',
    profile: '/api/auth/profile',
  },
} as const

export const fullUrl = (path: string) => `${API_BASE_URL}${path}`
