import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email et mot de passe requis' },
        { status: 400 }
      )
    }

    // Définir l'URL de l'API backend
    const BASE_URL =
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.API_BASE_URL ||
      'http://localhost:5000'

    console.log(
      "🔄 Tentative de connexion à l'API backend:",
      `${BASE_URL}/api/auth/login`
    )

    try {
      // Appel à l'API externe sur le port 5000
      const authResponse = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      console.log(
        '📡 Réponse API backend:',
        authResponse.status,
        authResponse.statusText
      )

      if (!authResponse.ok) {
        const errorData = await authResponse.json().catch(() => ({}))
        return NextResponse.json(
          { error: errorData.message || "Erreur d'authentification" },
          { status: authResponse.status }
        )
      }

      const authData = await authResponse.json()
      console.log('✅ Données reçues du backend:', authData)

      // Créer la réponse avec les cookies sécurisés
      const response = NextResponse.json({
        success: true,
        user: authData.user,
        message: 'Connexion réussie',
      })

      // Stockage sécurisé des tokens dans des cookies HTTP-only
      if (authData.token) {
        response.cookies.set('access_token', authData.token, {
          httpOnly: false, // Accessible en JS pour les appels API
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 15 * 60, // 15 minutes
          path: '/',
        })
      }

      if (authData.refreshToken) {
        response.cookies.set('refresh_token', authData.refreshToken, {
          httpOnly: true, // PAS accessible en JavaScript
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 7 * 24 * 60 * 60, // 7 jours
          path: '/',
        })
      }

      return response
    } catch (fetchError) {
      console.error("❌ Erreur de connexion à l'API backend:", fetchError)

      // Fallback en mode test local si l'API n'est pas disponible
      if (email === 'admin@publimatik.com' && password === 'admin123') {
        console.log('🔧 Mode fallback - utilisation des tokens de test')

        const jwt = require('jsonwebtoken')
        const testToken = jwt.sign(
          {
            sub: 'admin-test-id',
            email: 'admin@publimatik.com',
            role: 'admin',
            exp: Math.floor(Date.now() / 1000) + 15 * 60, // 15 minutes
          },
          process.env.JWT_SECRET || 'test-secret-key'
        )

        const authData = {
          token: testToken,
          refreshToken: 'test-refresh-token',
          user: {
            id: 'admin-test-id',
            email: 'admin@publimatik.com',
            name: 'Admin Test',
            role: 'admin',
          },
        }

        const response = NextResponse.json({
          success: true,
          user: authData.user,
          message: 'Connexion réussie (mode test)',
        })

        response.cookies.set('access_token', authData.token, {
          httpOnly: false,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 15 * 60,
          path: '/',
        })

        response.cookies.set('refresh_token', authData.refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 7 * 24 * 60 * 60,
          path: '/',
        })

        return response
      }

      return NextResponse.json(
        { error: "Impossible de se connecter à l'API d'authentification" },
        { status: 503 }
      )
    }
  } catch (error) {
    console.error('Erreur lors de la connexion:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
