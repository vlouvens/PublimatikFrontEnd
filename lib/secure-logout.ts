/**
 * Utilitaires de déconnexion sécurisée
 * Nettoyage complet des sessions, cookies et redirection forcée
 */

/**
 * Interface pour les options de déconnexion
 */
export interface LogoutOptions {
  /** Rediriger vers une page spécifique après déconnexion */
  redirectTo?: string
  /** Afficher un message de confirmation */
  showMessage?: boolean
  /** Message personnalisé à afficher */
  message?: string
  /** Forcer le rechargement de la page */
  forceReload?: boolean
}

/**
 * Nettoie tous les cookies d'authentification
 */
export function clearAuthCookies(): void {
  const cookiesToClear = [
    'auth_token',
    'access_token',
    'refresh_token',
    'session_id',
    'user_session',
    'next-auth.session-token',
    'next-auth.csrf-token',
    'publimatik_auth',
    'publimatik_session',
    '__Secure-next-auth.session-token',
    '__Host-next-auth.csrf-token',
  ]

  cookiesToClear.forEach(cookieName => {
    // Supprimer pour le domaine courant
    document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Strict`

    // Supprimer pour tous les sous-domaines
    const domain = window.location.hostname
    const domainParts = domain.split('.')

    // Nettoyer pour .exemple.com et .sous.exemple.com
    for (let i = 0; i < domainParts.length - 1; i++) {
      const currentDomain = '.' + domainParts.slice(i).join('.')
      document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${currentDomain}; SameSite=Strict`
    }

    // Pour les cookies sécurisés HTTPS
    if (window.location.protocol === 'https:') {
      document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; Secure; SameSite=Strict`
    }
  })
}

/**
 * Nettoie le localStorage et sessionStorage
 */
export function clearBrowserStorage(): void {
  const keysToRemove = [
    'auth_token',
    'accessToken',
    'refreshToken',
    'tokenExpiry',
    'refresh_token',
    'user_data',
    'session_data',
    'publimatik_auth',
    'publimatik_user',
    'next-auth.session-token',
    'user_profile',
    'auth_state',
  ]

  keysToRemove.forEach(key => {
    try {
      localStorage.removeItem(key)
      sessionStorage.removeItem(key)
    } catch (error) {
      console.warn(`Impossible de supprimer ${key}:`, error)
    }
  })

  // Nettoyer tout ce qui commence par 'auth_' ou 'session_'
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i)
    if (
      key &&
      (key.startsWith('auth_') ||
        key.startsWith('session_') ||
        key.startsWith('publimatik_'))
    ) {
      localStorage.removeItem(key)
    }
  }

  for (let i = sessionStorage.length - 1; i >= 0; i--) {
    const key = sessionStorage.key(i)
    if (
      key &&
      (key.startsWith('auth_') ||
        key.startsWith('session_') ||
        key.startsWith('publimatik_'))
    ) {
      sessionStorage.removeItem(key)
    }
  }
}

/**
 * Invalide la session côté serveur
 */
export async function invalidateServerSession(): Promise<void> {
  try {
    // Appeler l'endpoint de déconnexion côté serveur
    await fetch('/api/auth/invalidate-session', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  } catch (error) {
    console.warn("Impossible d'invalider la session serveur:", error)
    // Continue quand même la déconnexion côté client
  }
}

/**
 * Force une redirection sécurisée vers la page de login
 */
export function forceSecureRedirect(
  redirectTo: string = '/login',
  forceReload: boolean = false
): void {
  if (typeof window === 'undefined') return

  // S'assurer que redirectTo est une URL relative valide ou absolue
  let finalRedirectUrl = redirectTo

  // Si c'est une URL relative, s'assurer qu'elle commence par '/'
  if (!redirectTo.startsWith('http') && !redirectTo.startsWith('/')) {
    finalRedirectUrl = `/${redirectTo}`
  }

  // Pour éviter les redirections vers localhost:5000, forcer /login si nécessaire
  if (finalRedirectUrl.includes('localhost:5000') || finalRedirectUrl === '') {
    finalRedirectUrl = '/login'
  }

  if (process.env.NODE_ENV === 'development') {
    // eslint-disable-next-line no-console
    console.log('[SECURE REDIRECT] Redirecting to:', finalRedirectUrl)
  }

  // Empêcher le retour en arrière en remplaçant l'historique
  window.history.replaceState(null, '', finalRedirectUrl)

  // Ajouter plusieurs entrées dans l'historique pour empêcher le retour
  for (let i = 0; i < 5; i++) {
    window.history.pushState(null, '', finalRedirectUrl)
  }

  // Écouter les tentatives de retour en arrière
  const preventBackNavigation = (event: PopStateEvent) => {
    console.log(
      '[SECURE REDIRECT] Preventing back navigation, redirecting to:',
      finalRedirectUrl
    )
    window.history.pushState(null, '', finalRedirectUrl)
    // Forcer la redirection si l'utilisateur essaie de revenir
    if (window.location.pathname !== finalRedirectUrl) {
      window.location.replace(finalRedirectUrl)
    }
  }

  window.addEventListener('popstate', preventBackNavigation)

  // Nettoyer l'event listener après un délai
  setTimeout(() => {
    window.removeEventListener('popstate', preventBackNavigation)
  }, 30000) // 30 secondes

  if (forceReload) {
    // Forcer le rechargement complet de la page
    window.location.replace(finalRedirectUrl)
  } else {
    // Redirection Next.js plus douce
    window.location.href = finalRedirectUrl
  }
}

/**
 * Nettoie complètement l'état de l'application
 */
export function clearAppState(): void {
  // Nettoyer les variables globales de l'application
  if (typeof window !== 'undefined') {
    // Réinitialiser les variables globales d'auth
    ;(window as any).__AUTH_STATE__ = null
    ;(window as any).__USER_DATA__ = null
    ;(window as any).__SESSION_DATA__ = null

    // Déclencher un événement personnalisé pour notifier les composants
    window.dispatchEvent(
      new CustomEvent('auth:logout', {
        detail: { reason: 'manual_logout' },
      })
    )
  }
}

/**
 * Déconnexion sécurisée complète
 * Cette fonction nettoie TOUT et force la redirection
 */
export async function secureLogout(options: LogoutOptions = {}): Promise<void> {
  const {
    redirectTo = '/login',
    showMessage = true,
    message = 'Déconnexion en cours...',
    forceReload = true,
  } = options

  try {
    // Afficher un message de chargement si demandé
    if (showMessage && typeof document !== 'undefined') {
      const loader = document.createElement('div')
      loader.id = 'logout-loader'
      loader.innerHTML = `
        <div style="
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0,0,0,0.8);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          font-family: system-ui;
        ">
          <div style="text-align: center;">
            <div style="
              border: 3px solid #f3f3f3;
              border-top: 3px solid #3498db;
              border-radius: 50%;
              width: 40px;
              height: 40px;
              animation: spin 2s linear infinite;
              margin: 0 auto 20px;
            "></div>
            <p>${message}</p>
          </div>
        </div>
        <style>
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        </style>
      `
      document.body.appendChild(loader)
    }

    // 1. Invalider la session côté serveur
    await invalidateServerSession()

    // 2. Nettoyer tous les cookies
    clearAuthCookies()

    // 3. Nettoyer le storage
    clearBrowserStorage()

    // 4. Nettoyer l'état de l'application
    clearAppState()

    // Attendre un peu pour que tout soit nettoyé
    await new Promise(resolve => setTimeout(resolve, 500))

    // 5. Redirection forcée
    forceSecureRedirect(redirectTo, forceReload)
  } catch (error) {
    console.error('Erreur lors de la déconnexion sécurisée:', error)

    // En cas d'erreur, forcer quand même la déconnexion
    clearAuthCookies()
    clearBrowserStorage()
    clearAppState()
    forceSecureRedirect(redirectTo, true) // Forcer le reload en cas d'erreur
  }
}

/**
 * Hook d'écoute des événements de déconnexion
 * À utiliser dans les composants qui ont besoin de réagir à la déconnexion
 */
export function useLogoutListener(
  callback: (reason: string) => void
): (() => void) | undefined {
  if (typeof window !== 'undefined') {
    const handleLogout = (event: CustomEvent) => {
      callback(event.detail?.reason || 'unknown')
    }

    window.addEventListener('auth:logout', handleLogout as EventListener)

    // Nettoyage
    return () => {
      window.removeEventListener('auth:logout', handleLogout as EventListener)
    }
  }
  return undefined
}

/**
 * Vérification si l'utilisateur est vraiment déconnecté
 * Utile pour les guards de route
 */
export function isCompletelyLoggedOut(): boolean {
  if (typeof window === 'undefined') return true

  // Vérifier cookies
  const hasCookies = document.cookie.split(';').some(cookie => {
    const name = cookie.trim().split('=')[0]
    return [
      'auth_token',
      'refresh_token',
      'session_id',
      'publimatik_auth',
    ].includes(name)
  })

  // Vérifier localStorage
  const hasLocalStorage = [
    'auth_token',
    'refresh_token',
    'user_data',
    'publimatik_auth',
  ].some(key => localStorage.getItem(key) !== null)

  // Vérifier sessionStorage
  const hasSessionStorage = [
    'auth_token',
    'session_data',
    'publimatik_session',
  ].some(key => sessionStorage.getItem(key) !== null)

  return !hasCookies && !hasLocalStorage && !hasSessionStorage
}
