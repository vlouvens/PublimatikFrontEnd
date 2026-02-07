import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    //const refreshToken = request.cookies.get('refresh_token')?.value
    const body = await request.json()
    const { refreshToken } = body

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Aucun refresh token trouvé' },
        { status: 400 }
      )
    }

    //Appeler l'API backend
    const apiResponse = await fetch(
      `${process.env.BACKEND_URL}/api/auth/refresh`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      }
    )

    const data = await apiResponse.json()

    if (apiResponse.ok && data.success) {
      //Définir les cookies sécurisés
      const nextResponse = NextResponse.json(data)
      nextResponse.cookies.set('access_token', data.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60, // 1 hour
        path: '/',
      })
      //Cookie pour le refresh token
      nextResponse.cookies.set('refresh_token', data.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      })
      return nextResponse
    } else {
      return NextResponse.json(
        {
          success: false,
          message: data.message || 'Erreur lors du rafraîchissement du token',
        },
        { status: apiResponse.status }
      )
    }
  } catch (error) {
    console.error('Erreur lors du rafraîchissement du token:', error)
    return NextResponse.json(
      { success: false, message: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
