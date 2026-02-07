import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth-middleware'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const authResult = await requireAdmin()
  if (authResult instanceof NextResponse) return authResult

  try {
    const plans = await prisma.plan.findMany({
      include: {
        _count: {
          select: {
            subscriptions: true,
          },
        },
      },
      orderBy: { price: 'asc' },
    })

    return NextResponse.json(plans)
  } catch (error) {
    console.error('Erreur lors de la récupération des plans:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const authResult = await requireAdmin()
  if (authResult instanceof NextResponse) return authResult

  try {
    const {
      name,
      displayName,
      displayNameEn,
      description,
      descriptionEn,
      price,
      priceYearly,
      currency,
      maxPosts,
      maxScheduled,
      maxPlatforms,
      maxTeamMembers,
      hasAnalytics,
      hasAI,
      hasAPI,
      hasPriority,
      isActive,
    } = await request.json()

    const plan = await prisma.plan.create({
      data: {
        name,
        displayName,
        displayNameEn,
        description,
        descriptionEn,
        price,
        priceYearly,
        currency,
        maxPosts,
        maxScheduled,
        maxPlatforms,
        maxTeamMembers,
        hasAnalytics,
        hasAI,
        hasAPI,
        hasPriority,
        isActive,
      },
    })

    return NextResponse.json({
      message: 'Plan créé avec succès',
      plan,
    })
  } catch (error) {
    console.error('Erreur lors de la création du plan:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
