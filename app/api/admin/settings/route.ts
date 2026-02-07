import { NextRequest, NextResponse } from 'next/server'
import { requireSuperAdmin } from '@/lib/auth-middleware'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const authResult = await requireSuperAdmin()
  if (authResult instanceof NextResponse) return authResult

  try {
    const settings = await prisma.systemSetting.findMany({
      orderBy: { key: 'asc' },
    })

    // Organiser les paramètres par catégorie
    const organizedSettings = settings.reduce((acc: any, setting: any) => {
      const category = setting.category || 'general'
      if (!acc[category]) {
        acc[category] = []
      }
      acc[category].push(setting)
      return acc
    }, {})

    return NextResponse.json(organizedSettings)
  } catch (error) {
    console.error('Erreur lors de la récupération des paramètres:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const authResult = await requireSuperAdmin()
  if (authResult instanceof NextResponse) return authResult

  try {
    const { key, value, type, category, description } = await request.json()

    const setting = await prisma.systemSetting.create({
      data: {
        key,
        value,
        type,
        category,
        description,
      },
    })

    return NextResponse.json({
      message: 'Paramètre créé avec succès',
      setting,
    })
  } catch (error) {
    console.error('Erreur lors de la création du paramètre:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  const authResult = await requireSuperAdmin()
  if (authResult instanceof NextResponse) return authResult

  try {
    const updates = await request.json()

    // Mise à jour multiple des paramètres
    const updatePromises = Object.entries(updates).map(([key, value]) =>
      prisma.systemSetting.updateMany({
        where: { key },
        data: {
          value: String(value),
          updatedAt: new Date(),
        },
      })
    )

    await Promise.all(updatePromises)

    return NextResponse.json({
      message: 'Paramètres mis à jour avec succès',
    })
  } catch (error) {
    console.error('Erreur lors de la mise à jour des paramètres:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
