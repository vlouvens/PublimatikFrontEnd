import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

// Schema de validation pour les paramètres de langue
const LocaleSchema = z.enum(['en', 'fr'], {
  errorMap: () => ({ message: 'Invalid locale. Only "en" and "fr" are supported.' })
})

// Validation de rate limiting pour les changements de langue
const rateLimitStore = new Map<string, { count: number; lastRequest: number }>()

export function validateLocale(locale: string): 'en' | 'fr' {
  const result = LocaleSchema.safeParse(locale)
  return result.success ? result.data : 'en' // Fallback vers anglais
}

export function sanitizeLanguageParam(param: unknown): 'en' | 'fr' {
  if (typeof param !== 'string') return 'en'
  
  // Nettoyer et valider le paramètre
  const cleaned = param.toLowerCase().trim().substring(0, 2)
  return validateLocale(cleaned)
}

export function checkI18nRateLimit(request: NextRequest): boolean {
  const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
  const now = Date.now()
  const windowMs = 60 * 1000 // 1 minute
  const maxRequests = 10 // Max 10 changements de langue par minute

  const userRequests = rateLimitStore.get(ip)
  
  if (!userRequests) {
    rateLimitStore.set(ip, { count: 1, lastRequest: now })
    return true
  }

  // Reset si la fenêtre est expirée
  if (now - userRequests.lastRequest > windowMs) {
    rateLimitStore.set(ip, { count: 1, lastRequest: now })
    return true
  }

  // Vérifier la limite
  if (userRequests.count >= maxRequests) {
    return false
  }

  // Incrémenter le compteur
  userRequests.count++
  userRequests.lastRequest = now
  
  return true
}

export function createI18nSecurityHeaders(): Headers {
  const headers = new Headers()
  
  // Empêcher l'injection de scripts dans les paramètres de langue
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('X-Frame-Options', 'DENY')
  headers.set('X-XSS-Protection', '1; mode=block')
  
  // CSP pour protéger contre l'injection de code
  headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;"
  )
  
  return headers
}

export function logI18nSecurityEvent(
  type: 'invalid_locale' | 'rate_limit_exceeded' | 'suspicious_activity',
  details: Record<string, any>
) {
  console.warn(`[I18N-SECURITY] ${type}:`, {
    timestamp: new Date().toISOString(),
    ...details
  })
}

// Nettoyage périodique du rate limiting store
setInterval(() => {
  const now = Date.now()
  const windowMs = 60 * 1000
  
  for (const [ip, data] of rateLimitStore.entries()) {
    if (now - data.lastRequest > windowMs) {
      rateLimitStore.delete(ip)
    }
  }
}, 5 * 60 * 1000) // Nettoyer toutes les 5 minutes
