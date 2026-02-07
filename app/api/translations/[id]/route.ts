import { NextRequest, NextResponse } from 'next/server'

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

// GET - Récupérer une traduction spécifique par ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Translation ID is required',
        },
        { status: 400 }
      )
    }

    // Pour l'instant, on simule des données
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
    ]

    const translation = mockTranslations.find(t => t.id === id)

    if (!translation) {
      return NextResponse.json(
        {
          success: false,
          error: 'Translation not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      translation,
    })

    // Quand la table sera créée, utiliser cette requête :
    /*
    const translation = await prisma.dynamicTranslation.findUnique({
      where: { id }
    })

    if (!translation) {
      return NextResponse.json({
        success: false,
        error: 'Translation not found'
      }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      translation
    })
    */
  } catch (error) {
    console.error('Error fetching translation:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch translation',
      },
      { status: 500 }
    )
  }
}

// PATCH - Mettre à jour une traduction spécifique
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const body = await request.json()

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Translation ID is required',
        },
        { status: 400 }
      )
    }

    const { key, fr, en, category, isActive } = body

    // Valider que au moins un champ est fourni
    if (!key && !fr && !en && !category && isActive === undefined) {
      return NextResponse.json(
        {
          success: false,
          error: 'At least one field must be provided for update',
        },
        { status: 400 }
      )
    }

    // Construire les données de mise à jour
    const updateData: any = {
      updatedAt: new Date(),
    }

    if (key !== undefined) updateData.key = key
    if (fr !== undefined) updateData.fr = fr
    if (en !== undefined) updateData.en = en
    if (category !== undefined) updateData.category = category
    if (isActive !== undefined) updateData.isActive = isActive

    // Pour l'instant, on simule la mise à jour
    const updatedTranslation: DynamicTranslation = {
      id,
      key: key || 'mock.key',
      fr: fr || 'Texte français',
      en: en || 'English text',
      category: category || 'general',
      isActive: isActive !== undefined ? isActive : true,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date(),
    }

    return NextResponse.json({
      success: true,
      translation: updatedTranslation,
      message: 'Translation updated successfully',
    })

    // Quand la table sera créée, utiliser cette requête :
    /*
    const translation = await prisma.dynamicTranslation.update({
      where: { id },
      data: updateData
    })

    return NextResponse.json({
      success: true,
      translation,
      message: 'Translation updated successfully'
    })
    */
  } catch (error) {
    console.error('Error updating translation:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update translation',
      },
      { status: 500 }
    )
  }
}

// DELETE - Supprimer une traduction spécifique
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Translation ID is required',
        },
        { status: 400 }
      )
    }

    // Pour l'instant, on simule la suppression
    return NextResponse.json({
      success: true,
      id,
      message: 'Translation deleted successfully',
    })

    // Quand la table sera créée, utiliser cette requête :
    /*
    const translation = await prisma.dynamicTranslation.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      translation,
      message: 'Translation deleted successfully'
    })
    */
  } catch (error) {
    console.error('Error deleting translation:', error)

    // Gérer le cas où la traduction n'existe pas
    if (
      error instanceof Error &&
      error.message.includes('Record to delete does not exist')
    ) {
      return NextResponse.json(
        {
          success: false,
          error: 'Translation not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete translation',
      },
      { status: 500 }
    )
  }
}
