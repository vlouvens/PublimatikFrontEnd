import { NextRequest, NextResponse } from 'next/server'
import API_CONFIG from '@/lib/api-config'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email et mot de passe requis' },
        { status: 400 }
      )
    }

    // Validation de la configuration API
    if (!API_CONFIG.validate()) {
      return NextResponse.json(
        { error: 'Configuration API invalide' },
        { status: 500 }
      )
    }

    // Si en mode fallback, utiliser directement l'authentification locale
    if (API_CONFIG.AUTH_MODE === 'fallback') {
      console.log('🔄 Mode fallback activé - utilisation des tokens de test')

      // Accepter plusieurs mots de passe pour les tests
      if (
        email === 'admin@publimatik.com' &&
        (password === 'admin123' ||
          password === 'Admin123!' ||
          password === 'admin123!')
      ) {
        const jwt = require('jsonwebtoken')
        const now = Math.floor(Date.now() / 1000)
        const testToken = jwt.sign(
          {
            sub: 'admin-test-id',
            email: 'admin@publimatik.com',
            role: 'admin',
            iat: now,
            exp: now + 15 * 60,
          },
          process.env.JWT_SECRET || 'test-secret-key'
        )

        const response = NextResponse.json({
          success: true,
          user: {
            id: 'admin-test-id',
            email: 'admin@publimatik.com',
            name: 'Admin Test',
            role: 'admin',
          },
          message: 'Connexion réussie (mode test)',
        })

        response.cookies.set('access_token', testToken, {
          httpOnly: false,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 15 * 60,
          path: '/',
        })

        response.cookies.set('refresh_token', 'test-refresh-token', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 7 * 24 * 60 * 60,
          path: '/',
        })

        return response
      } else {
        return NextResponse.json(
          { error: 'Identifiants invalides (mode test)' },
          { status: 401 }
        )
      }
    }

    // Mode backend - Connexion à l'API externe sur port 5080
    const backendUrl = API_CONFIG.BACKEND_BASE_URL
    console.log('🔄 Mode backend activé - connexion à:', `${backendUrl}/api/auth/login`)

    try {
      const authResponse = await fetch(`${backendUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-API-Source': 'publimatik-frontend'
        },
        body: JSON.stringify({ email, password }),
      })

      console.log('📡 Réponse API backend:', authResponse.status, authResponse.statusText)

      if (!authResponse.ok) {
        const errorData = await authResponse.json().catch(() => ({}))
        return NextResponse.json(
          { 
            error: errorData.message || errorData.error || 'Erreur d\'authentification backend',
            backend: true,
            status: authResponse.status 
          },
          { status: authResponse.status }
        )
      }

      const authData = await authResponse.json()
      console.log('✅ Données reçues du backend:', authData)

      const response = NextResponse.json({
        success: true,
        user: authData.user,
        message: 'Connexion réussie',
      })

      // CORRECTIF EXPERT: Propager les cookies du backend au lieu de créer nos propres cookies
      const backendCookies = authResponse.headers.get('set-cookie')
      if (backendCookies) {
        console.log('🍪 Propagation des cookies du backend...')
        
        // Parser et propager chaque cookie du backend
        const cookieStrings = Array.isArray(backendCookies) ? backendCookies : [backendCookies]
        
        cookieStrings.forEach(cookieString => {
          const [nameValue, ...attributes] = cookieString.split(';')
          const [name, value] = nameValue.split('=')
          
          if (name && value) {
            const cookieOptions: any = { path: '/' }
            
            // Parser les attributs du cookie
            attributes.forEach(attr => {
              const [key, val] = attr.trim().split('=')
              const keyLower = key.toLowerCase()
              
              if (keyLower === 'httponly') cookieOptions.httpOnly = true
              else if (keyLower === 'secure') cookieOptions.secure = true
              else if (keyLower === 'samesite') cookieOptions.sameSite = val || 'lax'
              else if (keyLower === 'max-age') cookieOptions.maxAge = parseInt(val)
              else if (keyLower === 'path') cookieOptions.path = val
            })
            
            response.cookies.set(name.trim(), value.trim(), cookieOptions)
            console.log(`✅ Cookie propagé: ${name.trim()}`)
          }
        })
      } else {
        console.log('⚠️ Pas de cookies reçus du backend')
      }

      return response

    } catch (backendError: any) {
      console.error('❌ Erreur de connexion au backend:', backendError.message)
      
      // En cas d'erreur backend, basculer temporairement en mode fallback
      if (backendError.code === 'ECONNREFUSED') {
        return NextResponse.json(
          { 
            error: `Backend indisponible sur ${backendUrl}. Vérifiez que l'API est démarrée sur le port 5080.`,
            backend: false,
            fallback: true
          },
          { status: 503 }
        )
      }

      return NextResponse.json(
        { 
          error: 'Erreur de communication avec le backend',
          details: backendError.message,
          backend: false 
        },
        { status: 500 }
      )
    }

  } catch (error: any) {
    console.error('❌ Erreur générale:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
