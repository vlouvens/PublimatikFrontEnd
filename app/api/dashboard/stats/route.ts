import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

type PostData = {
  id: string
  status: string
  scheduledAt: Date | null
  createdAt: Date
  platforms: string
}

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        subscription: true,
        posts: {
          select: {
            id: true,
            status: true,
            scheduledAt: true,
            createdAt: true,
            platforms: true,
          },
        },
        apiUsage: {
          where: {
            createdAt: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
            },
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    // Calcul des statistiques
    const now = new Date()
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

    // Posts ce mois-ci
    const postsThisMonth = user.posts.filter(
      (post: PostData) => post.createdAt >= thisMonth && post.createdAt <= now
    ).length

    // Posts le mois dernier
    const postsLastMonth = user.posts.filter((post: PostData) => {
      const postDate = new Date(post.createdAt)
      return postDate >= lastMonth && postDate < thisMonth
    }).length // Calcul du pourcentage de changement
    const postsGrowth =
      postsLastMonth === 0
        ? postsThisMonth > 0
          ? 100
          : 0
        : Math.round(((postsThisMonth - postsLastMonth) / postsLastMonth) * 100)

    // Posts programmés (dans le futur)
    const scheduledPosts = user.posts.filter(
      (post: PostData) =>
        post.scheduledAt &&
        new Date(post.scheduledAt) > now &&
        post.status === 'SCHEDULED'
    ).length

    // Posts publiés
    const publishedPosts = user.posts.filter(
      (post: PostData) => post.status === 'PUBLISHED'
    ).length

    // Posts en brouillon
    const draftPosts = user.posts.filter(
      (post: PostData) => post.status === 'DRAFT'
    ).length

    // Posts publiés ce mois-ci
    const publishedPostsThisMonth = user.posts.filter(
      (post: PostData) =>
        post.status === 'PUBLISHED' &&
        post.createdAt >= thisMonth &&
        post.createdAt <= now
    ).length

    // Utilisation de l'IA ce mois-ci
    const aiUsageThisMonth = user.apiUsage.reduce(
      (sum: number, usage: any) => sum + usage.requestCount,
      0
    ) // Limite selon le plan
    const aiLimits = {
      STARTER: 50,
      PRO: 200,
      BUSINESS: 500,
    }

    const aiLimit =
      aiLimits[user.subscription?.plan as keyof typeof aiLimits] || 50

    // Plateformes les plus utilisées
    const platformUsage = user.posts.reduce(
      (acc: Record<string, number>, post: PostData) => {
        try {
          const platforms = JSON.parse(post.platforms) as string[]
          platforms.forEach(platform => {
            acc[platform] = (acc[platform] || 0) + 1
          })
        } catch (error) {
          // Si le parsing échoue, on ignore ce post
          console.warn('Erreur parsing platforms:', post.platforms)
        }
        return acc
      },
      {}
    )

    const topPlatforms = Object.entries(platformUsage)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 3)
      .map(([platform, count]) => ({ platform, count }))

    // Prochaines publications (dans les 7 prochains jours)
    const nextWeek = new Date()
    nextWeek.setDate(nextWeek.getDate() + 7)

    const upcomingPosts = user.posts
      .filter(
        (post: PostData) =>
          post.scheduledAt &&
          new Date(post.scheduledAt) > now &&
          new Date(post.scheduledAt) <= nextWeek &&
          post.status === 'SCHEDULED'
      )
      .sort(
        (a: PostData, b: PostData) =>
          new Date(a.scheduledAt!).getTime() -
          new Date(b.scheduledAt!).getTime()
      )
      .slice(0, 5)

    const stats = {
      // Statistiques de base pour StatsCards
      totalPosts: user.posts.length,
      scheduledPosts,
      publishedPosts,
      draftPosts,

      // Statistiques supplémentaires pour le dashboard
      postsThisMonth,
      postsGrowth,
      publishedPostsThisMonth,
      aiUsage: {
        used: aiUsageThisMonth,
        limit: aiLimit,
        percentage: Math.round((aiUsageThisMonth / aiLimit) * 100),
      },
      topPlatforms,
      upcomingPosts: upcomingPosts.length,
      plan: user.subscription?.plan || 'STARTER',
      planStatus: user.subscription?.status || 'ACTIVE',
    }

    return NextResponse.json({ stats })
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
