import { NextRequest, NextResponse } from 'next/server'
// import { PrismaClient } from '@prisma/client'

// const prisma = new PrismaClient()

// Interface pour les traductions dynamiques
interface DynamicTranslation {
  id: string
  key: string
  fr: string
  en: string
  category: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

// GET - Récupérer toutes les traductions actives
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const locale = searchParams.get('locale')

    // Construire la requête selon les paramètres
    const whereClause: any = {
      isActive: true,
    }

    if (category) {
      whereClause.category = category
    }

    // Pour l'instant, on simule des données car la table n'existe pas encore
    // TODO: Remplacer par une vraie requête Prisma quand la table sera créée
    const mockTranslations: DynamicTranslation[] = [
      {
        id: '1',
        key: 'dashboard.welcome_message',
        fr: 'Bienvenue dans votre espace de travail personnalisé',
        en: 'Welcome to your personalized workspace',
        category: 'dashboard',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '2',
        key: 'posts.create_success',
        fr: 'Votre publication a été créée avec succès',
        en: 'Your post has been successfully created',
        category: 'posts',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '3',
        key: 'analytics.performance_tip',
        fr: 'Astuce: Publiez entre 14h et 16h pour un meilleur engagement',
        en: 'Tip: Post between 2-4 PM for better engagement',
        category: 'analytics',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '4',
        key: 'features.ai_suggestions',
        fr: 'Suggestions IA personnalisées disponibles',
        en: 'Personalized AI suggestions available',
        category: 'features',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '5',
        key: 'subscription.upgrade_prompt',
        fr: 'Passez à Pro pour débloquer toutes les fonctionnalités',
        en: 'Upgrade to Pro to unlock all features',
        category: 'subscription',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    // Filtrer par catégorie si spécifiée
    let filteredTranslations = mockTranslations
    if (category) {
      filteredTranslations = mockTranslations.filter(
        t => t.category === category
      )
    }

    return NextResponse.json({
      success: true,
      translations: filteredTranslations,
      total: filteredTranslations.length,
      category: category || 'all',
    })

    // Quand la table sera créée, utiliser cette requête :
    /*
    const translations = await prisma.dynamicTranslation.findMany({
      where: whereClause,
      orderBy: {
        key: 'asc'
      }
    })

    return NextResponse.json({
      success: true,
      translations,
      total: translations.length,
      category: category || 'all'
    })
    */
  } catch (error) {
    console.error('Error fetching translations:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch translations',
        translations: [],
      },
      { status: 500 }
    )
  }
}

// POST - Créer une nouvelle traduction
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { key, fr, en, category = 'general' } = body

    if (!key || !fr || !en) {
      return NextResponse.json(
        {
          success: false,
          error: 'Key, French and English translations are required',
        },
        { status: 400 }
      )
    }

    // Pour l'instant, on simule la création
    const newTranslation: DynamicTranslation = {
      id: Date.now().toString(),
      key,
      fr,
      en,
      category,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    return NextResponse.json({
      success: true,
      translation: newTranslation,
      message: 'Translation created successfully',
    })

    // Quand la table sera créée, utiliser cette requête :
    /*
    const translation = await prisma.dynamicTranslation.create({
      data: {
        key,
        fr,
        en,
        category,
        isActive: true
      }
    })

    return NextResponse.json({
      success: true,
      translation,
      message: 'Translation created successfully'
    })
    */
  } catch (error) {
    console.error('Error creating translation:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create translation',
      },
      { status: 500 }
    )
  }
}

// PUT - Mettre à jour toutes les traductions (import en masse)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { translations } = body

    if (!Array.isArray(translations)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Translations array is required',
        },
        { status: 400 }
      )
    }

    // Valider chaque traduction
    const validTranslations = translations.filter(
      t => t.key && t.fr && t.en && t.category
    )

    if (validTranslations.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No valid translations provided',
        },
        { status: 400 }
      )
    }

    // Pour l'instant, on simule la mise à jour en masse
    const updatedTranslations = validTranslations.map(t => ({
      ...t,
      id: t.id || Date.now().toString() + Math.random(),
      isActive: t.isActive !== undefined ? t.isActive : true,
      updatedAt: new Date(),
    }))

    return NextResponse.json({
      success: true,
      translations: updatedTranslations,
      total: updatedTranslations.length,
      message: 'Translations updated successfully',
    })

    // Quand la table sera créée, utiliser cette requête :
    /*
    const results = await Promise.all(
      validTranslations.map(async (translation) => {
        return await prisma.dynamicTranslation.upsert({
          where: { key: translation.key },
          update: {
            fr: translation.fr,
            en: translation.en,
            category: translation.category,
            isActive: translation.isActive !== undefined ? translation.isActive : true
          },
          create: {
            key: translation.key,
            fr: translation.fr,
            en: translation.en,
            category: translation.category,
            isActive: translation.isActive !== undefined ? translation.isActive : true
          }
        })
      })
    )

    return NextResponse.json({
      success: true,
      translations: results,
      total: results.length,
      message: 'Translations updated successfully'
    })
    */
  } catch (error) {
    console.error('Error updating translations:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update translations',
      },
      { status: 500 }
    )
  }
}

// DELETE - Supprimer toutes les traductions (admin seulement)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const confirm = searchParams.get('confirm')

    if (confirm !== 'true') {
      return NextResponse.json(
        {
          success: false,
          error: 'Confirmation required',
        },
        { status: 400 }
      )
    }

    // Pour l'instant, on simule la suppression
    let deletedCount = 0
    if (category) {
      deletedCount = 3 // Simule la suppression d'une catégorie
    } else {
      deletedCount = 10 // Simule la suppression de tout
    }

    return NextResponse.json({
      success: true,
      deletedCount,
      category: category || 'all',
      message: `${deletedCount} translations deleted successfully`,
    })

    // Quand la table sera créée, utiliser cette requête :
    /*
    const whereClause = category ? { category } : {}
    
    const result = await prisma.dynamicTranslation.deleteMany({
      where: whereClause
    })

    return NextResponse.json({
      success: true,
      deletedCount: result.count,
      category: category || 'all',
      message: `${result.count} translations deleted successfully`
    })
    */
  } catch (error) {
    console.error('Error deleting translations:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete translations',
      },
      { status: 500 }
    )
  }
}
