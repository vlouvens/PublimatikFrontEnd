import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth-middleware'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const authResult = await requireAdmin()
  if (authResult instanceof NextResponse) return authResult

  try {
    // Calculer les statistiques
    const [
      totalUsers,
      activeUsers,
      totalSubscriptions,
      totalPlans,
      totalPosts,
      recentUsers,
      recentPosts,
      subscriptionsByPlan,
    ] = await Promise.all([
      // Total des utilisateurs
      prisma.user.count(),

      // Utilisateurs actifs (connectés dans les 30 derniers jours)
      prisma.user.count({
        where: {
          lastLoginAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),

      // Total des abonnements actifs
      prisma.subscription.count({
        where: { status: 'ACTIVE' },
      }),

      // Total des plans
      prisma.plan.count(),

      // Total des posts
      prisma.post.count(),

      // Nouveaux utilisateurs cette semaine
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),

      // Nouveaux posts cette semaine
      prisma.post.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),

      // Abonnements par plan
      prisma.plan.findMany({
        include: {
          _count: {
            select: {
              subscriptions: {
                where: { status: 'ACTIVE' },
              },
            },
          },
        },
      }),
    ])

    // Calculer la croissance des utilisateurs (comparaison avec la semaine précédente)
    const lastWeekUsers = await prisma.user.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
          lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
    })

    const userGrowth =
      lastWeekUsers > 0
        ? (((recentUsers - lastWeekUsers) / lastWeekUsers) * 100).toFixed(1)
        : '0'

    // Calculer le revenu total (estimation basée sur les abonnements actifs et leurs plans)
    const activeSubscriptionsWithPlans = await prisma.subscription.findMany({
      where: { status: 'ACTIVE' },
      include: {
        planRef: {
          select: {
            price: true,
          },
        },
      },
    })

    const totalRevenue = activeSubscriptionsWithPlans.reduce(
      (sum: number, sub: any) => {
        return sum + (sub.planRef?.price || 0)
      },
      0
    )

    const stats = {
      overview: {
        totalUsers,
        activeUsers,
        totalSubscriptions,
        totalPlans,
        totalPosts,
        totalRevenue: totalRevenue,
      },
      growth: {
        newUsersThisWeek: recentUsers,
        newPostsThisWeek: recentPosts,
        userGrowthRate: parseFloat(userGrowth),
      },
      subscriptions: subscriptionsByPlan.map((plan: any) => ({
        planName: plan.displayName,
        planNameEn: plan.displayNameEn,
        activeSubscriptions: plan._count.subscriptions,
        price: plan.price,
      })),
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
