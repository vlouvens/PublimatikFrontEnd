import { NextRequest, NextResponse } from 'next/server'
// Générateur de token de test minimal (non sécurisé, tests uniquement)
const createTestToken = (seed: string) =>
  Buffer.from(`${seed}.${Date.now()}`).toString('base64')

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      email = 'admin@publimatik.com',
      userId = 'admin-test-id',
      role = 'admin',
    } = body

    // Créer un vrai token JWT
    const accessToken = createTestToken(email)

    // Créer un refresh token (simulé pour les tests)
    const refreshToken =
      'refresh_' + Math.random().toString(36).substring(2) + '_' + Date.now()

    const response = NextResponse.json({
      success: true,
      accessToken,
      refreshToken,
      message: 'Tokens de test générés avec succès',
      user: {
        id: userId,
        email,
        role,
      },
    })

    // Définir les cookies avec les vrais tokens
    response.cookies.set('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60, // 1 heure
      path: '/',
    })

    response.cookies.set('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7, // 7 jours
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Erreur lors de la génération des tokens de test:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erreur interne du serveur',
      },
      { status: 500 }
    )
  }
}
