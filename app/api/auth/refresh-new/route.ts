import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get('refresh_token')?.value

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Aucun refresh token trouvé' },
        { status: 401 }
      )
    }

    // Pour les tests, utiliser un refresh token simple
    if (refreshToken === 'test-refresh-token') {
      // Créer un nouveau access token
      const newAccessToken = jwt.sign(
        {
          sub: 'admin-test-id',
          email: 'admin@publimatik.com',
          role: 'admin',
          exp: Math.floor(Date.now() / 1000) + 15 * 60, // 15 minutes
        },
        process.env.JWT_SECRET || 'test-secret-key'
      )

      const user = {
        id: 'admin-test-id',
        email: 'admin@publimatik.com',
        name: 'Admin Test',
        role: 'admin',
      }

      // Créer la réponse avec le nouveau token
      const response = NextResponse.json({
        success: true,
        user,
        message: 'Token rafraîchi avec succès',
      })

      // Mettre à jour l'access token
      response.cookies.set('access_token', newAccessToken, {
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60, // 15 minutes
        path: '/',
      })

      return response
    }

    // Si le refresh token n'est pas valide, supprimer les cookies
    const response = NextResponse.json(
      { error: 'Refresh token invalide' },
      { status: 401 }
    )

    response.cookies.set('access_token', '', {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    })

    response.cookies.set('refresh_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Erreur lors du rafraîchissement du token:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
