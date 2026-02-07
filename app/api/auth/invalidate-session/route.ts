/**
 * API endpoint pour invalider une session côté serveur
 * Utilisé pour des déconnexions forcées ou des raisons de sécurité
 */

import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const { sessionId, reason } = await request.json()

    // Log de sécurité pour audit
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.log('[SECURITY] Session invalidation requested:', {
        sessionId: sessionId ? `${sessionId.substring(0, 8)}...` : 'none',
        reason: reason || 'manual logout',
        timestamp: new Date().toISOString(),
        userAgent: request.headers.get('user-agent'),
        ip:
          request.headers.get('x-forwarded-for') ||
          request.headers.get('x-real-ip') ||
          'unknown',
      })
    }

    // Récupérer tous les cookies d'authentification
    const cookieStore = cookies()
    const authTokens = [
      // Cookies spécifiques projet
      'publimatik_access_token',
      'publimatik_refresh_token',
      'publimatik_user',
      'publimatik_session_id',
      // Cookies d'implémentations actuelles
      'access_token',
      'refresh_token',
      'auth_token',
      // Cookies next-auth
      'next-auth.session-token',
      'next-auth.csrf-token',
    ]

    // Invalider tous les cookies d'authentification côté serveur
    const response = NextResponse.json(
      {
        success: true,
        message: 'Session invalidated successfully',
        invalidatedAt: new Date().toISOString(),
        reason: reason || 'manual logout',
      },
      { status: 200 }
    )

    // Supprimer tous les cookies d'authentification
    authTokens.forEach(tokenName => {
      // Supprimer pour le domaine actuel
      response.cookies.set(tokenName, '', {
        expires: new Date(0),
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: 'lax',
      })

      // Supprimer pour les sous-domaines potentiels
      const domain = request.headers.get('host')?.split(':')[0]
      if (domain) {
        response.cookies.set(tokenName, '', {
          expires: new Date(0),
          path: '/',
          domain: `.${domain}`,
          secure: process.env.NODE_ENV === 'production',
          httpOnly: true,
          sameSite: 'lax',
        })
      }
    })

    // Headers de sécurité supplémentaires
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate')
    response.headers.set('Pragma', 'no-cache')
    response.headers.set('Expires', '0')

    return response
  } catch (error: any) {
    // Log d'erreur pour debug
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.error('[ERROR] Session invalidation failed:', error)
    }

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to invalidate session',
        error:
          process.env.NODE_ENV === 'development'
            ? error.message
            : 'Internal server error',
      },
      { status: 500 }
    )
  }
}

// Méthode GET pour vérifier le status de l'endpoint
export async function GET() {
  return NextResponse.json(
    {
      endpoint: '/api/auth/invalidate-session',
      status: 'active',
      description: 'Server-side session invalidation endpoint',
      methods: ['POST'],
      requiredBody: {
        sessionId: 'string (optional)',
        reason: 'string (optional)',
      },
    },
    { status: 200 }
  )
}
