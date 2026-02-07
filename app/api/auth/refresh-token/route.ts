import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { refreshToken, token } = body

    if (!refreshToken || !token) {
      return NextResponse.json(
        {
          error: 'refreshToken et token sont requis',
          success: false,
        },
        { status: 400 }
      )
    }

    // Vérifier d'abord le token actuel depuis les cookies
    const currentAccessToken = request.cookies.get('access_token')?.value
    const currentRefreshToken = request.cookies.get('refresh_token')?.value

    // Appeler l'API backend avec les bonnes données
    const backendUrl =
      process.env.BACKEND_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      'http://localhost:5000'

    const apiResponse = await fetch(`${backendUrl}/api/auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refreshToken: refreshToken || currentRefreshToken,
        token: token || currentAccessToken,
      }),
    })

    const data = await apiResponse.json()

    if (apiResponse.ok && data.success) {
      // Créer la réponse avec les nouveaux tokens
      const nextResponse = NextResponse.json({
        success: true,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        message: 'Token rafraîchi avec succès',
      })

      // Définir les cookies sécurisés avec les nouveaux tokens
      nextResponse.cookies.set('access_token', data.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60, // 1 heure
        path: '/',
      })

      nextResponse.cookies.set('refresh_token', data.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 24 * 7, // 7 jours
        path: '/',
      })

      return nextResponse
    } else {
      // Erreur lors du rafraîchissement
      return NextResponse.json(
        {
          success: false,
          error: data.message || 'Erreur lors du rafraîchissement du token',
          code: 'REFRESH_FAILED',
        },
        { status: apiResponse.status }
      )
    }
  } catch (error) {
    console.error('Erreur lors du rafraîchissement du token:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erreur interne du serveur',
        code: 'INTERNAL_ERROR',
      },
      { status: 500 }
    )
  }
}
