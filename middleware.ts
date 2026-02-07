import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Configuration des chemins publics
const PUBLIC_PATHS = [
  '/',
  '/login',
  '/register',
  '/logout',
  '/api/auth',
  '/api/translations',
  '/api/posts', // ✅ Ajout des routes posts pour éviter le loading infini
  '/api/posts/stats',
  '/api/posts/popular-tags',
  // ✅ /backend n'est plus un chemin public en mode fallback
  ...(process.env.AUTH_MODE === 'backend' ? ['/backend'] : []),
  '/forgot-password',
  '/reset-password',
  '/about',
  '/pricing',
  '/contact',
  '/features',
  '/faq',
  '/legal',
  '/api/health',
  '/test-session',
  '/unauthorized',
  // ✅ Chemins du site vitrine (accessible sans authentification)
  '/fr',
  '/en',
  '/fr/features',
  '/en/features',
  '/fr/pricing',
  '/en/pricing',
  '/fr/about',
  '/en/about',
]

// Routes protégées qui nécessitent une authentification
const PROTECTED_ROUTES = [
  '/dashboard',
  '/profile',
  '/posts',
  '/analytics',
  '/settings',
]

// Routes qui nécessitent des rôles spécifiques
const ROLE_BASED_ROUTES = {
  '/admin': ['Admin', 'SuperAdmin'],
  '/superadmin': ['SuperAdmin'],
}

// Routes accessibles seulement aux utilisateurs non authentifiés
const AUTH_ONLY_ROUTES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
]

// Chemins exclus de la localisation
const LOCALE_EXCLUDED_PATHS = [
  '/login',
  '/register',
  '/logout',
  '/dashboard',
  '/admin',
  '/profile',
  '/posts',
  '/analytics',
  '/settings',
  '/api',
  // ✅ /backend exclu seulement en mode backend
  ...(process.env.AUTH_MODE === 'backend' ? ['/backend'] : []),
  '/test-session',
  '/unauthorized',
]

// Configuration de l'internationalisation
const LOCALES = ['fr', 'en', 'es', 'de']
const DEFAULT_LOCALE = 'fr'

/**
 * Détermine la locale à utiliser basée sur les headers Accept-Language
 */
function getLocale(request: NextRequest): string {
  const pathname = request.nextUrl.pathname
  const pathnameHasLocale = LOCALES.some(
    locale => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (!pathnameHasLocale) {
    const acceptLang = request.headers.get('accept-language')
    if (acceptLang) {
      for (const locale of LOCALES) {
        if (acceptLang.includes(locale)) {
          return locale
        }
      }
    }
  }
  return DEFAULT_LOCALE
}

/**
 * Vérifie si un chemin est public
 */
function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some(path => {
    if (path.endsWith('/api/auth')) {
      return pathname.startsWith(path)
    }
    // ✅ Gérer /backend seulement en mode backend
    if (path === '/backend' && process.env.AUTH_MODE === 'backend') {
      return pathname.startsWith(path)
    }
    return pathname === path || pathname.startsWith(`${path}/`)
  })
}

/**
 * Vérifie si un chemin est protégé
 */
function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTES.some(route => pathname.startsWith(route))
}

/**
 * Parse un JWT sans vérification de signature (pour les claims basiques)
 * Version améliorée avec meilleure gestion des erreurs
 */
function parseJWT(token: string): any {
  try {
    if (!token || typeof token !== 'string' || token.split('.').length !== 3) {
      return null
    }

    const base64Url = token.split('.')[1]
    if (!base64Url) return null

    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')

    // Gérer les padding manquants
    const paddedBase64 = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '='
    )

    // Décodage sécurisé
    let jsonPayload: string
    try {
      jsonPayload = decodeURIComponent(
        atob(paddedBase64)
          .split('')
          .map(c => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
          .join('')
      )
    } catch (e) {
      return null
    }

    try {
      return JSON.parse(jsonPayload)
    } catch {
      return null
    }
  } catch {
    return null
  }
}

/**
 * Vérifie si l'utilisateur est authentifié avec une validation rigoureuse
 */
function isAuthenticated(request: NextRequest): boolean {
  // CORRECTION: Le backend envoie __Host-access_token, pas access_token
  const accessToken =
    request.cookies.get('__Host-access_token')?.value ||
    request.cookies.get('access_token')?.value

  if (!accessToken) return false

  try {
    const payload = parseJWT(accessToken)
    if (!payload) return false

    // Vérifications obligatoires
    if (!payload.sub || !payload.exp || !payload.iat) {
      return false
    }

    // Vérifier l'expiration du token
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp <= now) {
      return false
    }

    // Vérification supplémentaire de validité
    // Le token ne doit pas avoir été émis dans le futur
    if (payload.iat > now) {
      return false
    }

    return true
  } catch {
    return false
  }
}

/**
 * Récupère le rôle de l'utilisateur depuis le JWT
 */
function getUserRole(request: NextRequest): string | null {
  // CORRECTION: Le backend envoie __Host-access_token, pas access_token
  const accessToken =
    request.cookies.get('__Host-access_token')?.value ||
    request.cookies.get('access_token')?.value
  if (!accessToken) return null

  const payload = parseJWT(accessToken)
  return payload?.role || null
}

/**
 * Vérifie les permissions pour les routes basées sur les rôles
 */
function checkRolePermissions(
  pathname: string,
  userRole: string | null
): boolean {
  for (const [route, requiredRoles] of Object.entries(ROLE_BASED_ROUTES)) {
    if (pathname.startsWith(route)) {
      return userRole ? requiredRoles.includes(userRole) : false
    }
  }
  return true // Pas de restriction de rôle pour cette route
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 1. Gestion des routes API
  if (pathname.startsWith('/api/')) {
    // Les routes API publiques passent toujours
    if (isPublicPath(pathname)) {
      return NextResponse.next()
    }

    // Vérification d'authentification pour les API protégées
    if (!isAuthenticated(request)) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // Vérification des rôles pour les API admin
    if (pathname.startsWith('/api/admin')) {
      const userRole = getUserRole(request)
      if (!checkRolePermissions('/admin', userRole)) {
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        )
      }
    }

    return NextResponse.next()
  }

  // 2. Normalisation des chemins localisés
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length >= 2 && LOCALES.includes(parts[0])) {
    const subpath = `/${parts.slice(1).join('/')}`
    const isExcludedFromLocale = LOCALE_EXCLUDED_PATHS.some(
      p => subpath === p || subpath.startsWith(`${p}/`)
    )

    if (isExcludedFromLocale) {
      const url = request.nextUrl.clone()
      url.pathname = subpath
      return NextResponse.redirect(url)
    }
  }

  // 3. Gestion de l'internationalisation
  const pathnameIsMissingLocale = LOCALES.every(
    locale => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  )

  const isLocaleExcluded = LOCALE_EXCLUDED_PATHS.some(
    p => pathname === p || pathname.startsWith(`${p}/`)
  )

  if (pathnameIsMissingLocale && !isLocaleExcluded) {
    const locale = getLocale(request)
    const url = request.nextUrl.clone()
    url.pathname = `/${locale}${pathname}`
    return NextResponse.redirect(url)
  }

  // 4. Vérification de l'authentification
  const isLoggedIn = isAuthenticated(request)
  const userRole = getUserRole(request)

  // CORRECTION: Ne plus rediriger automatiquement vers le dashboard quand on est connecté
  // Laisser l'utilisateur naviguer sur les pages publiques même s'il est connecté

  // Rediriger les utilisateurs authentifiés depuis les pages d'auth
  if (isLoggedIn && AUTH_ONLY_ROUTES.includes(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  // Vérifier l'accès aux routes protégées
  if (!isLoggedIn && (isProtectedPath(pathname) || !isPublicPath(pathname))) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'

    // Ajouter la redirection seulement pour les chemins valides
    if (pathname !== '/login' && !pathname.includes('undefined')) {
      url.searchParams.set('redirect', pathname)
    }

    return NextResponse.redirect(url)
  }

  // 5. Vérification des permissions basées sur les rôles
  if (isLoggedIn && !checkRolePermissions(pathname, userRole)) {
    const url = request.nextUrl.clone()
    url.pathname = '/unauthorized'
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|\\.well-known|public).*)',
  ],
}
