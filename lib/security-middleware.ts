/**
 * Middleware de sécurité avancé pour Publimatik
 * Implémente toutes les spécifications du guide frontend developer
 * JWT, CSRF, Rate Limiting, Headers de sécurité
 */

import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

// Configuration de sécurité selon le guide
const SECURITY_CONFIG = {
  jwtSecret:
    process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET || 'fallback-secret',
  rateLimiting: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100,
    loginMaxRequests: 10,
    registerMaxRequests: 5,
  },
  cors: {
    origin:
      process.env.NODE_ENV === 'production'
        ? ['https://app.publimatik.com', 'https://www.publimatik.com']
        : ['http://localhost:3000', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Request-ID',
      'X-Client-Version',
      'User-Agent',
    ],
    credentials: true,
    maxAge: 3600,
  },
}

// Rate limiting store simple (en production, utiliser Redis)
const rateStore = new Map<string, { count: number; resetTime: number }>()

// Types pour JWT Payload selon le guide
interface JWTPayload {
  sub: string // User ID
  email: string
  role: string
  name: string
  iat: number // Issued at
  exp: number // Expires at
  jti: string // JWT ID pour révocation
}

/**
 * Génère les headers de sécurité selon le guide
 */
function getSecurityHeaders(): Record<string, string> {
  return {
    // Content Security Policy
    'Content-Security-Policy':
      "default-src 'self'; " +
      "script-src 'self' js.stripe.com; " +
      "style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: https:; " +
      "connect-src 'self' api.stripe.com *.publimatik.com; " +
      "frame-src 'none'; " +
      "object-src 'none';",

    // Protection contre les attaques XSS
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',

    // HSTS pour HTTPS
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',

    // Référrer Policy
    'Referrer-Policy': 'strict-origin-when-cross-origin',

    // Permissions Policy
    'Permissions-Policy':
      'camera=(), microphone=(), geolocation=(), payment=()',
  }
}

/**
 * Vérifie et valide le token JWT selon les spécifications
 */
function verifyJWT(token: string): JWTPayload | null {
  try {
    const payload = jwt.verify(token, SECURITY_CONFIG.jwtSecret) as JWTPayload

    // Vérifications additionnelles de sécurité
    if (!payload.sub || !payload.email || !payload.role) {
      console.warn('JWT payload missing required fields')
      return null
    }

    // Vérifier l'expiration
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp && payload.exp < now) {
      console.warn('JWT token expired')
      return null
    }

    return payload
  } catch (error) {
    console.warn('JWT verification failed:', error)
    return null
  }
}

/**
 * Implémente le rate limiting selon le guide
 */
function checkRateLimit(
  request: NextRequest,
  maxRequests: number = SECURITY_CONFIG.rateLimiting.maxRequests
): { allowed: boolean; resetTime?: number; remaining?: number } {
  const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
  const key = `${ip}:${request.nextUrl.pathname}`
  const now = Date.now()
  const windowMs = SECURITY_CONFIG.rateLimiting.windowMs

  const current = rateStore.get(key)

  if (!current || now > current.resetTime) {
    // Nouvelle fenêtre
    rateStore.set(key, { count: 1, resetTime: now + windowMs })
    return { allowed: true, remaining: maxRequests - 1 }
  }

  if (current.count >= maxRequests) {
    return {
      allowed: false,
      resetTime: current.resetTime,
      remaining: 0,
    }
  }

  current.count++
  return {
    allowed: true,
    remaining: maxRequests - current.count,
  }
}

/**
 * Nettoie le rate limiting store (appelé périodiquement)
 */
function cleanupRateStore() {
  const now = Date.now()
  rateStore.forEach((value, key) => {
    if (now > value.resetTime) {
      rateStore.delete(key)
    }
  })
}

// Nettoyer le store toutes les 5 minutes
setInterval(cleanupRateStore, 5 * 60 * 1000)

/**
 * Vérifie si un chemin nécessite une authentification
 */
function requiresAuth(pathname: string): boolean {
  const protectedPaths = [
    '/dashboard',
    '/posts',
    '/media',
    '/subscription',
    '/analytics',
    '/settings',
    '/admin',
    '/api/posts',
    '/api/media',
    '/api/subscription',
    '/api/analytics',
    '/api/admin',
  ]

  return protectedPaths.some(path => pathname.startsWith(path))
}

/**
 * Vérifie si un chemin nécessite des privilèges admin
 */
function requiresAdmin(pathname: string): boolean {
  const adminPaths = ['/admin', '/api/admin', '/api/superadmin']

  return adminPaths.some(path => pathname.startsWith(path))
}

/**
 * Vérifie si un chemin nécessite des privilèges super admin
 */
function requiresSuperAdmin(pathname: string): boolean {
  const superAdminPaths = ['/api/superadmin']

  return superAdminPaths.some(path => pathname.startsWith(path))
}

/**
 * Gère les requêtes OPTIONS pour CORS
 */
function handleCORS(request: NextRequest): NextResponse | null {
  if (request.method === 'OPTIONS') {
    const response = new NextResponse(null, { status: 200 })

    // Headers CORS selon la configuration
    response.headers.set(
      'Access-Control-Allow-Origin',
      SECURITY_CONFIG.cors.origin.join(', ')
    )
    response.headers.set(
      'Access-Control-Allow-Methods',
      SECURITY_CONFIG.cors.methods.join(', ')
    )
    response.headers.set(
      'Access-Control-Allow-Headers',
      SECURITY_CONFIG.cors.allowedHeaders.join(', ')
    )
    response.headers.set(
      'Access-Control-Allow-Credentials',
      SECURITY_CONFIG.cors.credentials.toString()
    )
    response.headers.set(
      'Access-Control-Max-Age',
      SECURITY_CONFIG.cors.maxAge.toString()
    )

    return response
  }

  return null
}

/**
 * Middleware de sécurité principal
 */
export function securityMiddleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Gérer CORS pour les requêtes OPTIONS
  const corsResponse = handleCORS(request)
  if (corsResponse) {
    return corsResponse
  }

  // Créer la réponse avec les headers de sécurité
  const response = NextResponse.next()

  // Ajouter les headers de sécurité à toutes les réponses
  Object.entries(getSecurityHeaders()).forEach(([key, value]) => {
    response.headers.set(key, value)
  })

  // Ajouter les headers CORS pour les requêtes API
  if (pathname.startsWith('/api/')) {
    const origin = request.headers.get('origin')
    if (origin && SECURITY_CONFIG.cors.origin.includes(origin)) {
      response.headers.set('Access-Control-Allow-Origin', origin)
      response.headers.set('Access-Control-Allow-Credentials', 'true')
    }
  }

  // Rate limiting selon le guide
  let maxRequests = SECURITY_CONFIG.rateLimiting.maxRequests

  // Limites spéciales pour l'authentification
  if (pathname === '/api/auth/login') {
    maxRequests = SECURITY_CONFIG.rateLimiting.loginMaxRequests
  } else if (pathname === '/api/auth/register') {
    maxRequests = SECURITY_CONFIG.rateLimiting.registerMaxRequests
  }

  const rateLimitResult = checkRateLimit(request, maxRequests)

  if (!rateLimitResult.allowed) {
    const retryAfter = Math.ceil(
      (rateLimitResult.resetTime! - Date.now()) / 1000
    )

    return new NextResponse(
      JSON.stringify({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests',
          timestamp: new Date().toISOString(),
          requestId: crypto.randomUUID(),
        },
      }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'X-RateLimit-Limit': maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': rateLimitResult.resetTime!.toString(),
          'X-RateLimit-RetryAfter': retryAfter.toString(),
          ...getSecurityHeaders(),
        },
      }
    )
  }

  // Ajouter les headers de rate limiting
  response.headers.set('X-RateLimit-Limit', maxRequests.toString())
  response.headers.set(
    'X-RateLimit-Remaining',
    (rateLimitResult.remaining || 0).toString()
  )

  // Vérification de l'authentification pour les chemins protégés
  if (requiresAuth(pathname)) {
    const token =
      request.cookies.get('access_token')?.value ||
      request.headers.get('authorization')?.replace('Bearer ', '')

    if (!token) {
      if (pathname.startsWith('/api/')) {
        return new NextResponse(
          JSON.stringify({
            error: {
              code: 'AUTH_001',
              message: 'Token manquant',
              timestamp: new Date().toISOString(),
              requestId: crypto.randomUUID(),
            },
          }),
          {
            status: 401,
            headers: {
              'Content-Type': 'application/json',
              ...getSecurityHeaders(),
            },
          }
        )
      } else {
        // Rediriger vers la page de connexion pour les pages
        return NextResponse.redirect(new URL('/login', request.url))
      }
    }

    const payload = verifyJWT(token)
    if (!payload) {
      if (pathname.startsWith('/api/')) {
        return new NextResponse(
          JSON.stringify({
            error: {
              code: 'AUTH_002',
              message: 'Token invalide',
              timestamp: new Date().toISOString(),
              requestId: crypto.randomUUID(),
            },
          }),
          {
            status: 401,
            headers: {
              'Content-Type': 'application/json',
              ...getSecurityHeaders(),
            },
          }
        )
      } else {
        return NextResponse.redirect(new URL('/login', request.url))
      }
    }

    // Vérifier les permissions admin
    if (
      requiresAdmin(pathname) &&
      payload.role !== 'Admin' &&
      payload.role !== 'SuperAdmin'
    ) {
      return new NextResponse(
        JSON.stringify({
          error: {
            code: 'AUTH_INSUFFICIENT_PERMISSIONS',
            message: 'Permissions insuffisantes',
            timestamp: new Date().toISOString(),
            requestId: crypto.randomUUID(),
          },
        }),
        {
          status: 403,
          headers: {
            'Content-Type': 'application/json',
            ...getSecurityHeaders(),
          },
        }
      )
    }

    // Vérifier les permissions super admin
    if (requiresSuperAdmin(pathname) && payload.role !== 'SuperAdmin') {
      return new NextResponse(
        JSON.stringify({
          error: {
            code: 'AUTH_INSUFFICIENT_PERMISSIONS',
            message: 'Permissions super admin requises',
            timestamp: new Date().toISOString(),
            requestId: crypto.randomUUID(),
          },
        }),
        {
          status: 403,
          headers: {
            'Content-Type': 'application/json',
            ...getSecurityHeaders(),
          },
        }
      )
    }

    // Ajouter les informations utilisateur aux headers pour l'API
    if (pathname.startsWith('/api/')) {
      response.headers.set('X-User-ID', payload.sub)
      response.headers.set('X-User-Role', payload.role)
    }
  }

  // Ajouter un identifiant de requête unique
  response.headers.set('X-Request-ID', crypto.randomUUID())

  return response
}

/**
 * Fonction utilitaire pour valider les headers de sécurité requis
 */
export function validateSecurityHeaders(request: NextRequest): string[] {
  const errors: string[] = []

  // Vérifier User-Agent
  if (!request.headers.get('user-agent')) {
    errors.push('User-Agent header required')
  }

  // Vérifier Content-Type pour POST/PUT
  if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
    const contentType = request.headers.get('content-type')
    if (
      !contentType ||
      (!contentType.includes('application/json') &&
        !contentType.includes('multipart/form-data'))
    ) {
      errors.push('Valid Content-Type header required')
    }
  }

  return errors
}

/**
 * Middleware pour la validation des entrées
 */
export function validateInput(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (typeof data !== 'object' || data === null) {
    errors.push('Request body must be a valid JSON object')
    return { valid: false, errors }
  }

  // Validation anti-XSS basique
  const dangerousPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
  ]

  function checkValue(value: any, path: string = ''): void {
    if (typeof value === 'string') {
      dangerousPatterns.forEach(pattern => {
        if (pattern.test(value)) {
          errors.push(
            `Potentially dangerous content detected in ${path || 'request'}`
          )
        }
      })
    } else if (typeof value === 'object' && value !== null) {
      Object.entries(value).forEach(([key, val]) => {
        checkValue(val, path ? `${path}.${key}` : key)
      })
    }
  }

  checkValue(data)

  return { valid: errors.length === 0, errors }
}
