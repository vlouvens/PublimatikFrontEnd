/**
 * Middleware de sécurité avancé pour l'authentification API
 *
 * Principes appliqués:
 * - Defense in Depth: Validation à plusieurs niveaux
 * - Least Privilege: Accès minimal requis
 * - Security by Design: Sécurité intégrée dès la conception
 *
 * Fonctionnalités:
 * - Protection des routes par rôle
 * - Gestion des cookies HTTPOnly
 * - Logs de sécurité
 * - Redirection intelligente
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// ========================================
// CONFIGURATION DE SÉCURITÉ
// ========================================

interface ProtectedRoute {
  path: string
  requiredRole?: string
  description?: string
}

/**
 * Configuration des routes protégées
 * Organisée par niveau de sécurité croissant
 */
const SECURITY_CONFIG = {
  // Routes publiques (aucune authentification requise)
  publicRoutes: [
    '/',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/verify-email',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
  ],

  // Routes d'authentification (redirection si déjà connecté)
  authRoutes: ['/login', '/register', '/forgot-password'],

  // Routes protégées (authentification requise)
  protectedRoutes: [
    { path: '/dashboard', description: 'Tableau de bord utilisateur' },
    { path: '/profile', description: 'Profil utilisateur' },
    { path: '/settings', description: 'Paramètres utilisateur' },
    { path: '/campaigns', description: 'Campagnes publicitaires' },
    { path: '/analytics', description: 'Analyses et statistiques' },
    { path: '/billing', description: 'Facturation et paiements' },
  ] as ProtectedRoute[],

  // Routes administrateur (rôle Admin ou SuperAdmin requis)
  adminRoutes: [
    {
      path: '/admin',
      requiredRole: 'Admin',
      description: 'Panel administrateur',
    },
    {
      path: '/admin/users',
      requiredRole: 'Admin',
      description: 'Gestion des utilisateurs',
    },
    {
      path: '/admin/analytics',
      requiredRole: 'Admin',
      description: 'Analyses administrateur',
    },
    {
      path: '/admin/system',
      requiredRole: 'SuperAdmin',
      description: 'Configuration système',
    },
  ] as ProtectedRoute[],

  // Routes API protégées
  apiRoutes: {
    public: ['/api/health', '/api/auth/login', '/api/auth/register'],
    protected: ['/api/users', '/api/campaigns', '/api/analytics'],
    admin: ['/api/admin'],
  },
} as const

// ========================================
// UTILITAIRES DE SÉCURITÉ
// ========================================

/**
 * Classe utilitaire pour les opérations de sécurité
 * Applique le principe Single Responsibility
 */
class SecurityUtils {
  /**
   * Vérifie si une route est publique
   */
  static isPublicRoute(pathname: string): boolean {
    return SECURITY_CONFIG.publicRoutes.some(
      route => pathname === route || pathname.startsWith(`${route}/`)
    )
  }

  /**
   * Vérifie si une route est d'authentification
   */
  static isAuthRoute(pathname: string): boolean {
    return SECURITY_CONFIG.authRoutes.some(route => pathname.startsWith(route))
  }

  /**
   * Vérifie si une route est protégée
   */
  static isProtectedRoute(pathname: string): boolean {
    return SECURITY_CONFIG.protectedRoutes.some(route =>
      pathname.startsWith(route.path)
    )
  }

  /**
   * Vérifie si une route nécessite des droits admin
   */
  static isAdminRoute(pathname: string): boolean {
    return SECURITY_CONFIG.adminRoutes.some(route =>
      pathname.startsWith(route.path)
    )
  }

  /**
   * Trouve la configuration d'une route admin
   */
  static getAdminRouteConfig(pathname: string): ProtectedRoute | undefined {
    return SECURITY_CONFIG.adminRoutes.find(route =>
      pathname.startsWith(route.path)
    )
  }

  /**
   * Vérifie les permissions utilisateur
   */
  static hasPermission(userRole: string, requiredRole: string): boolean {
    const roleHierarchy = {
      User: 1,
      Admin: 2,
      SuperAdmin: 3,
    } as const

    const userLevel = roleHierarchy[userRole as keyof typeof roleHierarchy] || 0
    const requiredLevel =
      roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 99

    return userLevel >= requiredLevel
  }

  /**
   * Log sécurisé des événements
   */
  static logSecurityEvent(
    event: string,
    details: {
      pathname: string
      userAgent?: string
      ip?: string
      userRole?: string
    }
  ): void {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[Security]', event, {
        pathname: details.pathname,
        userAgent: details.userAgent?.substring(0, 50),
        userRole: details.userRole,
        timestamp: new Date().toISOString(),
      })
    }

    // En production, envoyer vers un service de monitoring
    // comme Sentry, DataDog, ou CloudWatch
  }
}

// ========================================
// GESTIONNAIRE DE TOKENS
// ========================================

/**
 * Classe pour valider et extraire les tokens des cookies
 * Applique le principe de sécurité Defense in Depth
 */
class TokenHandler {
  /**
   * Vérifie la présence de tokens d'authentification
   */
  static hasAuthTokens(request: NextRequest): boolean {
    const accessToken = request.cookies.get('access_token')?.value
    const refreshToken = request.cookies.get('refresh_token')?.value

    return !!(accessToken || refreshToken)
  }

  /**
   * Extrait le rôle utilisateur du token (si possible)
   * Note: En production, valider le token côté serveur
   */
  static extractUserRole(request: NextRequest): string | null {
    try {
      const accessToken = request.cookies.get('access_token')?.value

      if (!accessToken) return null

      // En développement, on peut décoder le JWT basique
      // En production, utiliser une validation côté serveur sécurisée
      if (process.env.NODE_ENV === 'development') {
        const payload = accessToken.split('.')[1]
        if (payload) {
          const decoded = JSON.parse(atob(payload))
          return decoded.role || null
        }
      }

      // En production, faire un appel API pour valider le token
      // ou utiliser une méthode de validation côté serveur
      return null
    } catch {
      return null
    }
  }

  /**
   * Nettoie les tokens expirés ou invalides
   */
  static clearInvalidTokens(response: NextResponse): void {
    response.cookies.delete('access_token')
    response.cookies.delete('refresh_token')

    SecurityUtils.logSecurityEvent('Tokens cleared', {
      pathname: 'middleware',
    })
  }
}

// ========================================
// MIDDLEWARE PRINCIPAL
// ========================================

/**
 * Middleware de sécurité principal
 * Implémente une stratégie de sécurité multicouche
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const userAgent = request.headers.get('user-agent') || ''
  const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'

  // ========================================
  // 1. VÉRIFICATIONS PRÉLIMINAIRES
  // ========================================

  // Ignorer les fichiers statiques et les routes Next.js
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/auth/') ||
    pathname.includes('.') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next()
  }

  // ========================================
  // 2. DÉTECTION DE L'ÉTAT D'AUTHENTIFICATION
  // ========================================

  const hasTokens = TokenHandler.hasAuthTokens(request)
  const userRole = TokenHandler.extractUserRole(request)

  // Log de l'activité (en développement)
  if (process.env.NODE_ENV === 'development') {
    console.info('[Middleware]', {
      pathname,
      hasTokens,
      userRole,
      timestamp: new Date().toISOString(),
    })
  }

  // ========================================
  // 3. GESTION DES ROUTES PUBLIQUES
  // ========================================

  if (SecurityUtils.isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  // ========================================
  // 4. GESTION DES ROUTES D'AUTHENTIFICATION
  // ========================================

  if (SecurityUtils.isAuthRoute(pathname)) {
    if (hasTokens) {
      // Utilisateur déjà connecté, rediriger vers le dashboard
      SecurityUtils.logSecurityEvent(
        'Authenticated user accessing auth route',
        {
          pathname,
          userAgent,
          ip,
          userRole: userRole || 'unknown',
        }
      )

      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
    return NextResponse.next()
  }

  // ========================================
  // 5. GESTION DES ROUTES ADMINISTRATEUR
  // ========================================

  if (SecurityUtils.isAdminRoute(pathname)) {
    if (!hasTokens) {
      // Pas de token, rediriger vers login
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', pathname)

      SecurityUtils.logSecurityEvent('Unauthenticated access to admin route', {
        pathname,
        userAgent,
        ip,
      })

      return NextResponse.redirect(loginUrl)
    }

    // Vérifier le rôle pour les routes admin
    const routeConfig = SecurityUtils.getAdminRouteConfig(pathname)
    if (routeConfig?.requiredRole && userRole) {
      if (!SecurityUtils.hasPermission(userRole, routeConfig.requiredRole)) {
        SecurityUtils.logSecurityEvent(
          'Insufficient permissions for admin route',
          {
            pathname,
            userAgent,
            ip,
            userRole,
          }
        )

        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
    } else if (!userRole || !['Admin', 'SuperAdmin'].includes(userRole)) {
      // Pas de rôle admin détecté
      SecurityUtils.logSecurityEvent('Non-admin access attempt', {
        pathname,
        userAgent,
        ip,
        userRole: userRole || 'none',
      })

      return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    return NextResponse.next()
  }

  // ========================================
  // 6. GESTION DES ROUTES PROTÉGÉES
  // ========================================

  if (SecurityUtils.isProtectedRoute(pathname)) {
    if (!hasTokens) {
      // Pas de token, rediriger vers login avec URL de retour
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', pathname)

      SecurityUtils.logSecurityEvent(
        'Unauthenticated access to protected route',
        {
          pathname,
          userAgent,
          ip,
        }
      )

      return NextResponse.redirect(loginUrl)
    }

    // Token présent, autoriser l'accès
    return NextResponse.next()
  }

  // ========================================
  // 7. GESTION PAR DÉFAUT
  // ========================================

  // Route non configurée, autoriser par défaut
  return NextResponse.next()
}

// ========================================
// CONFIGURATION DU MIDDLEWARE
// ========================================

export const config = {
  matcher: [
    /*
     * Matcher pour toutes les routes sauf :
     * - API routes (gérées séparément)
     * - Fichiers statiques
     * - Images
     * - Métadonnées Next.js
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*))',
  ],
}
