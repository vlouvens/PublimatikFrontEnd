import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Configuration
const PUBLIC_PATHS = [
  '/',
  // Auth pages
  '/login',
  '/login-new',
  '/register',
  '/register-new',
  '/logout',
  // Auth APIs
  '/api/auth',
  // Autres pages publiques
  '/forgot-password',
  '/reset-password',
  '/about',
  '/pricing',
  '/contact',
  '/features',
  '/faq',
  '/legal',
  '/api/health',
]

const LOCALE_EXCLUDED_PATHS = [
  '/login',
  '/login-new',
  '/register',
  '/register-new',
  '/logout',
]

const ADMIN_PATHS = ['/admin', '/api/admin']
const locales = ['fr', 'en', 'es', 'de']
const defaultLocale = 'en'

function getLocale(request: NextRequest): string {
  const pathname = request.nextUrl.pathname
  const pathnameIsMissingLocale = locales.every(
    locale => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  )

  if (pathnameIsMissingLocale) {
    const acceptLang = request.headers.get('accept-language')
    if (acceptLang) {
      for (const locale of locales) {
        if (acceptLang.includes(locale)) {
          return locale
        }
      }
    }
  }
  return defaultLocale
}

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some(path => {
    if (path.endsWith('/api/auth')) {
      return pathname.startsWith(path)
    }
    return pathname === path || pathname.startsWith(path + '/')
  })
}

function isAdminPath(pathname: string): boolean {
  return ADMIN_PATHS.some(
    path => pathname === path || pathname.startsWith(path + '/')
  )
}

function isAuthenticated(request: NextRequest): boolean {
  const accessToken = request.cookies.get('access_token')?.value
  return !!accessToken
}

function parseJWT(token: string): any {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch {
    return null
  }
}

function getUserRole(request: NextRequest): string | null {
  const accessToken = request.cookies.get('access_token')?.value
  if (!accessToken) return null

  const payload = parseJWT(accessToken)
  return payload?.role || null
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  console.log(`[Middleware] ${request.method} ${pathname}`)

  // 1. Gestion des routes API
  if (pathname.startsWith('/api/')) {
    if (isPublicPath(pathname)) {
      return NextResponse.next()
    }

    if (!isAuthenticated(request)) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    if (pathname.startsWith('/api/admin')) {
      const role = getUserRole(request)
      if (role !== 'admin') {
        return NextResponse.json(
          { error: 'Accès administrateur requis' },
          { status: 403 }
        )
      }
    }

    return NextResponse.next()
  }

  // 2. Gestion de l'internationalisation
  const pathnameIsMissingLocale = locales.every(
    locale => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  )

  if (pathnameIsMissingLocale && !LOCALE_EXCLUDED_PATHS.includes(pathname)) {
    const locale = getLocale(request)
    const url = request.nextUrl.clone()
    url.pathname = `/${locale}${pathname}`
    return NextResponse.redirect(url)
  }

  // 3. Gestion de l'authentification
  const isPublic = isPublicPath(pathname)
  const isLoggedIn = isAuthenticated(request)

  if (!isPublic && !isLoggedIn) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'

    if (pathname !== '/login') {
      url.searchParams.set('redirect', pathname)
    }

    return NextResponse.redirect(url)
  }

  // Vérification admin
  if (isAdminPath(pathname)) {
    if (!isLoggedIn) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }

    const role = getUserRole(request)
    if (role !== 'admin') {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return NextResponse.redirect(url)
    }
  }

  // Rediriger les utilisateurs connectés qui vont sur login/register
  if (isLoggedIn && ['/login', '/register'].includes(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|\\.well-known).*)'],
}
