import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

// Fonction d'authentification JWT
async function authenticateJWT(request: NextRequest) {
  try {
    const token = request.cookies.get('access_token')?.value

    if (!token) {
      return {
        error: NextResponse.json(
          { error: "Token d'accès requis" },
          { status: 401 }
        ),
      }
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'test-secret-key'
    ) as any

    return {
      user: {
        id: decoded.sub,
        email: decoded.email,
        role: decoded.role || 'user',
      },
    }
  } catch (error) {
    return {
      error: NextResponse.json({ error: 'Token invalide' }, { status: 401 }),
    }
  }
}

// Interface pour les données utilisateur
interface UserProfile {
  id: string
  email: string
  name: string
  avatar?: string
  bio?: string
  language: string
  timezone: string
  theme: string
  notifications: {
    email: boolean
    push: boolean
    newsletter: boolean
  }
  security: {
    twoFactor: boolean
    lastPasswordChange: string
    sessionTimeout: number
  }
  subscription: {
    type: string
    expiresAt?: string
    features: string[]
  }
  stats: {
    postsCreated: number
    lastLogin: string
    totalLogins: number
  }
}

// Données utilisateur de démonstration
const demoUser: UserProfile = {
  id: 'demo-user-001',
  email: 'user@publimatik.com',
  name: 'Utilisateur Démo',
  avatar: '/images/demo-avatar.jpg',
  bio: 'Utilisateur de démonstration pour Publimatik',
  language: 'fr',
  timezone: 'Europe/Paris',
  theme: 'light',
  notifications: {
    email: true,
    push: true,
    newsletter: false,
  },
  security: {
    twoFactor: false,
    lastPasswordChange: new Date(
      Date.now() - 30 * 24 * 60 * 60 * 1000
    ).toISOString(),
    sessionTimeout: 30,
  },
  subscription: {
    type: 'premium',
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    features: ['advanced_analytics', 'custom_themes', 'priority_support'],
  },
  stats: {
    postsCreated: 42,
    lastLogin: new Date().toISOString(),
    totalLogins: 156,
  },
}

// GET /api/users/me - Récupérer le profil utilisateur
export async function GET(request: NextRequest) {
  try {
    // Authentification JWT
    const authResult = await authenticateJWT(request)
    if (authResult.error) {
      return authResult.error
    }

    const { user } = authResult

    return NextResponse.json({
      success: true,
      data: demoUser,
      message: 'Profil récupéré avec succès',
    })
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error)
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}

// PUT /api/users/me - Mettre à jour le profil utilisateur
export async function PUT(request: NextRequest) {
  try {
    // Authentification JWT
    const authResult = await authenticateJWT(request)
    if (authResult.error) {
      return authResult.error
    }

    const { user } = authResult
    const updates = await request.json()

    // Simulation de la mise à jour
    const updatedUser = {
      ...demoUser,
      ...updates,
      // Protection contre les modifications dangereuses
      id: demoUser.id,
      email: demoUser.email,
      stats: demoUser.stats,
    }

    return NextResponse.json({
      success: true,
      data: updatedUser,
      message: 'Profil mis à jour avec succès',
    })
  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil:', error)
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
