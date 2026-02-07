import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    // Récupérer les données depuis le body de la requête
    const body = await request.json()
    const { refreshToken, token } = body

    // Récupérer aussi depuis les cookies comme fallback
    const accessTokenFromCookie = request.cookies.get('access_token')?.value
    const refreshTokenFromCookie = request.cookies.get('refresh_token')?.value

    // Utiliser les tokens du body en priorité, sinon ceux des cookies
    const finalAccessToken = token || accessTokenFromCookie
    const finalRefreshToken = refreshToken || refreshTokenFromCookie

    // Appel à l'API externe pour déconnexion
    try {
      if (finalAccessToken) {
        const BASE_URL =
          process.env.BACKEND_URL ||
          process.env.NEXT_PUBLIC_API_URL ||
          process.env.API_BASE_URL ||
          'http://localhost:5000'

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${finalAccessToken}`,
        }

        const userAgent = request.headers.get('user-agent') || 'Unknown'
        const ipAddress =
          request.headers.get('x-forwarded-for') ||
          request.headers.get('x-real-ip') ||
          'client-side-unknown'

        const payload = JSON.stringify({
          refreshToken: finalRefreshToken,
          token: finalAccessToken,
          userAgent,
          ipAddress,
        })

        const apiResponse = await fetch(`${BASE_URL}/api/auth/logout`, {
          method: 'POST',
          headers,
          body: payload,
        })

        // Si l'API backend répond avec succès, on continue avec la déconnexion locale
        if (apiResponse.ok) {
          const apiData = await apiResponse.json()
          console.log('Déconnexion côté API réussie:', apiData)
        } else {
          console.warn('Erreur API lors de la déconnexion:', apiResponse.status)
        }
      }
    } catch (error) {
      console.warn('Erreur lors de la déconnexion côté API:', error)
      // On continue avec la déconnexion locale même en cas d'erreur API
    }

    const response = NextResponse.json({
      success: true,
      message: 'Déconnexion réussie',
    })

    // Supprimer tous les cookies d'authentification
    response.cookies.delete('access_token')
    response.cookies.delete('refresh_token')
    // Compat: nettoyer aussi un éventuel cookie auth_token
    response.cookies.delete('auth_token')

    return response
  } catch (error) {
    console.error('Erreur lors de la déconnexion:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erreur interne du serveur',
      },
      { status: 500 }
    )
  }
}
