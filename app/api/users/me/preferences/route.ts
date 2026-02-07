import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

// Schema de validation pour la langue
const LanguageSchema = z.object({
  language: z.enum(['en', 'fr'], {
    errorMap: () => ({ message: 'Language must be either "en" or "fr"' })
  })
})

// Schema de validation pour les préférences générales
const UserPreferencesSchema = z.object({
  general: z.object({
    language: z.enum(['en', 'fr']).optional(),
    timezone: z.string().optional(),
    theme: z.enum(['light', 'dark']).optional(),
    dateFormat: z.string().optional(),
    timeFormat: z.enum(['12h', '24h']).optional(),
  }).optional(),
  notifications: z.any().optional(),
  privacy: z.any().optional(),
  content: z.any().optional(),
  editor: z.any().optional(),
  dashboard: z.any().optional(),
})

// Préférences utilisateur de démonstration
let userPreferences = {
  general: {
    language: 'en', // Anglais par défaut
    timezone: 'UTC',
    theme: 'light',
    dateFormat: 'dd/mm/yyyy',
    timeFormat: '24h',
  },
  notifications: {
    email: {
      enabled: true,
      newsletter: false,
      productUpdates: true,
      securityAlerts: true,
      marketingEmails: false,
    },
    push: {
      enabled: true,
      newComments: true,
      newFollowers: true,
      postAnalytics: false,
      systemAlerts: true,
    },
    inApp: {
      enabled: true,
      sound: true,
      vibration: false,
      badge: true,
    },
  },
  privacy: {
    profileVisibility: 'public',
    showEmail: false,
    showStats: true,
    allowIndexing: true,
    dataCollection: true,
  },
  content: {
    autoSave: true,
    autoSaveInterval: 30,
    defaultPostVisibility: 'public',
    enableComments: true,
    moderateComments: false,
    allowGuestComments: true,
  },
  editor: {
    theme: 'vs-light',
    fontSize: 14,
    tabSize: 2,
    wordWrap: true,
    lineNumbers: true,
    minimap: false,
    autoComplete: true,
  },
  dashboard: {
    defaultView: 'overview',
    showTips: true,
    compactMode: false,
    refreshInterval: 300,
    chartType: 'line',
  },
}

// GET /api/users/me/preferences - Récupérer les préférences utilisateur
export async function GET(request: NextRequest) {
  try {
    // Retourner seulement la langue pour simplifier la réponse i18n
    return NextResponse.json({
      language: userPreferences.general.language,
      timezone: userPreferences.general.timezone,
      theme: userPreferences.general.theme,
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des préférences:', error)
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}

// PATCH /api/users/me/preferences - Mettre à jour les préférences utilisateur (sécurisé)
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()

    // Validation sécurisée de la langue uniquement
    if (body.language) {
      const validation = LanguageSchema.safeParse({ language: body.language })
      
      if (!validation.success) {
        return NextResponse.json(
          { 
            message: 'Invalid language format',
            errors: validation.error.issues,
          },
          { status: 400 }
        )
      }

      // Mise à jour sécurisée de la langue
      userPreferences.general.language = validation.data.language
      
      console.log(`[API] Language updated to: ${validation.data.language}`)
      
      return NextResponse.json({
        language: userPreferences.general.language,
        message: 'Language preference updated successfully',
      })
    }

    // Si d'autres préférences sont envoyées, les valider
    const validation = UserPreferencesSchema.safeParse(body)
    
    if (!validation.success) {
      return NextResponse.json(
        { 
          message: 'Invalid preferences format',
          errors: validation.error.issues,
        },
        { status: 400 }
      )
    }

    // Mise à jour sécurisée des préférences
    if (validation.data.general) {
      userPreferences.general = {
        ...userPreferences.general,
        ...validation.data.general,
      }
    }

    return NextResponse.json({
      language: userPreferences.general.language,
      message: 'Preferences updated successfully',
    })

  } catch (error) {
    console.error('Erreur lors de la mise à jour des préférences:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/users/me/preferences - Mettre à jour les préférences utilisateur (legacy)
export async function PUT(request: NextRequest) {
  // Rediriger vers PATCH pour la sécurité
  return PATCH(request)
}
