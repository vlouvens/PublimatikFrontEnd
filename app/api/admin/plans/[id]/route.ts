import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth-middleware'
import { prisma } from '@/lib/prisma'

interface Params {
  id: string
}

export async function GET(
  request: NextRequest,
  { params }: { params: Params }
) {
  const authResult = await requireAdmin()
  if (authResult instanceof NextResponse) return authResult

  try {
    const plan = await prisma.plan.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            subscriptions: true,
          },
        },
      },
    })

    if (!plan) {
      return NextResponse.json({ error: 'Plan non trouvé' }, { status: 404 })
    }

    return NextResponse.json(plan)
  } catch (error) {
    console.error('Erreur lors de la récupération du plan:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Params }
) {
  const authResult = await requireAdmin()
  if (authResult instanceof NextResponse) return authResult

  try {
    const updates = await request.json()

    const updatedPlan = await prisma.plan.update({
      where: { id: params.id },
      data: {
        ...updates,
        updatedAt: new Date(),
      },
    })

    return NextResponse.json({
      message: 'Plan mis à jour avec succès',
      plan: updatedPlan,
    })
  } catch (error) {
    console.error('Erreur lors de la mise à jour du plan:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Params }
) {
  const authResult = await requireAdmin()
  if (authResult instanceof NextResponse) return authResult

  try {
    // Vérifier s'il y a des abonnements actifs
    const activeSubscriptions = await prisma.subscription.count({
      where: { planId: params.id },
    })

    if (activeSubscriptions > 0) {
      return NextResponse.json(
        {
          error: 'Impossible de supprimer un plan ayant des abonnements actifs',
        },
        { status: 400 }
      )
    }

    await prisma.plan.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      message: 'Plan supprimé avec succès',
    })
  } catch (error) {
    console.error('Erreur lors de la suppression du plan:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
