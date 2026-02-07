// Remplacement: le middleware JWT local a été supprimé.
// On mocke un token de test simple pour les utilitaires locaux.
const createTestToken = (seed: string) =>
  Buffer.from(`${seed}.${Date.now()}`).toString('base64')
import {
  getCookie,
  setCookie,
  deleteCookie,
  getAllCookies,
  hasCookie,
} from '@/lib/cookie-utils'

/**
 * Utilitaire de test pour l'authentification
 * MISE À JOUR: Utilise maintenant les cookies au lieu du localStorage
 * Compatible avec le système d'authentification existant de Publimatik
 */

// Configuration de test
const TEST_USER = {
  id: 'admin-test-id',
  email: 'admin@publimatik.com',
  role: 'admin',
  name: 'Admin Test',
}

/**
 * Génère et stocke un token de test dans les cookies (comme le système existant)
 */
export function createAndStoreTestToken(): string {
  try {
    // Génération du token de test
    const testToken = createTestToken(TEST_USER.email)

    // Stockage dans les cookies (comme le système existant)
    if (typeof window !== 'undefined') {
      // Utilisation du même nom que le système existant
      setCookie('access_token', testToken, {
        expires: 7, // 7 jours
        path: '/',
        secure: false, // Pour le développement local
        sameSite: 'Lax',
      })

      // Token de rafraîchissement (optionnel)
      setCookie('refresh_token', testToken, {
        expires: 30, // 30 jours
        path: '/',
        secure: false,
        sameSite: 'Lax',
      })

      console.log(
        '✅ Token de test créé et stocké dans les cookies:',
        testToken.substring(0, 20) + '...'
      )
      return testToken
    }

    return testToken
  } catch (error) {
    console.error('❌ Erreur lors de la création du token de test:', error)
    throw error
  }
}

/**
 * Vérifie si un token valide existe dans les cookies
 */
export function hasValidToken(): boolean {
  if (typeof window === 'undefined') return false

  const token = getCookie('access_token')
  return Boolean(token && token.length > 10)
}

/**
 * Supprime tous les tokens et données utilisateur des cookies
 */
export function clearAuthData(): void {
  if (typeof window === 'undefined') return

  deleteCookie('access_token')
  deleteCookie('refresh_token')

  console.log("🧹 Données d'authentification supprimées des cookies")
}

/**
 * Récupère le token actuellement stocké dans les cookies
 */
export function getCurrentToken(): string | null {
  if (typeof window === 'undefined') return null
  return getCookie('access_token')
}

/**
 * Test complet du système d'authentification avec cookies
 */
export function testAuthSystem(): {
  hasToken: boolean
  tokenValid: boolean
  userData: any
  recommendations: string[]
  cookieInfo: any
} {
  const recommendations: string[] = []

  // Vérification de la présence du token dans les cookies
  const hasToken = hasValidToken()
  if (!hasToken) {
    recommendations.push(
      '🔧 Exécutez createAndStoreTestToken() pour créer un token de test'
    )
  }

  // Vérification de la validité du token
  const token = getCurrentToken()
  const tokenValid = Boolean(token && token.length > 50)

  // Récupération des informations sur les cookies
  const cookieInfo = {
    accessToken: getCookie('access_token') ? '✅ Présent' : '❌ Absent',
    refreshToken: getCookie('refresh_token') ? '✅ Présent' : '❌ Absent',
    allCookies: getAllCookies(),
  }

  // Données utilisateur de test (statiques pour les tests)
  const userData = TEST_USER

  if (!token) {
    recommendations.push('🍪 Token access_token manquant dans les cookies')
  }

  if (token && token.length < 50) {
    recommendations.push('⚠️ Token semble trop court pour être un JWT valide')
  }

  return {
    hasToken,
    tokenValid,
    userData,
    recommendations,
    cookieInfo,
  }
}

// Export par défaut pour une utilisation facile
export default {
  createAndStoreTestToken,
  hasValidToken,
  clearAuthData,
  getCurrentToken,
  testAuthSystem,
  TEST_USER,
}
