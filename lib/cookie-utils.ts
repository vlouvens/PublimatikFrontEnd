/**
 * Utilitaire pour gérer les cookies côté client
 * Adaptation pour Publimatik qui utilise les cookies au lieu du localStorage
 */

/**
 * Récupère la valeur d'un cookie par son nom
 */
export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null

  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)

  if (parts.length === 2) {
    const cookieValue = parts.pop()?.split(';').shift()
    return cookieValue || null
  }

  return null
}

/**
 * Définit un cookie avec les options appropriées
 */
export function setCookie(
  name: string,
  value: string,
  options: {
    expires?: number // nombre de jours
    path?: string
    domain?: string
    secure?: boolean
    sameSite?: 'Strict' | 'Lax' | 'None'
  } = {}
): void {
  if (typeof document === 'undefined') return

  const {
    expires = 7, // 7 jours par défaut
    path = '/',
    domain,
    secure = false,
    sameSite = 'Lax',
  } = options

  let cookieString = `${name}=${encodeURIComponent(value)}`

  if (expires) {
    const date = new Date()
    date.setTime(date.getTime() + expires * 24 * 60 * 60 * 1000)
    cookieString += `; expires=${date.toUTCString()}`
  }

  cookieString += `; path=${path}`

  if (domain) {
    cookieString += `; domain=${domain}`
  }

  if (secure) {
    cookieString += `; secure`
  }

  cookieString += `; sameSite=${sameSite}`

  document.cookie = cookieString
}

/**
 * Supprime un cookie
 */
export function deleteCookie(name: string, path: string = '/'): void {
  if (typeof document === 'undefined') return
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path};`
}

/**
 * Récupère tous les cookies sous forme d'objet
 */
export function getAllCookies(): Record<string, string> {
  if (typeof document === 'undefined') return {}

  const cookies: Record<string, string> = {}

  document.cookie.split(';').forEach(cookie => {
    const [name, value] = cookie.trim().split('=')
    if (name && value) {
      cookies[name] = decodeURIComponent(value)
    }
  })

  return cookies
}

/**
 * Vérifie si un cookie existe
 */
export function hasCookie(name: string): boolean {
  return getCookie(name) !== null
}
