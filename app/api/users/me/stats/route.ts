import { NextRequest, NextResponse } from 'next/server'

// Statistiques utilisateur de démonstration
const userStats = {
  overview: {
    totalPosts: 42,
    totalViews: 15678,
    totalEngagements: 3456,
    conversionRate: 12.5,
  },
  recent: {
    postsThisWeek: 3,
    postsThisMonth: 12,
    avgViewsPerPost: 372,
    topPerformingPost: {
      id: 'post-123',
      title: 'Guide complet du marketing digital',
      views: 2456,
      engagements: 189,
    },
  },
  analytics: {
    dailyStats: [
      { date: '2025-01-10', views: 145, engagements: 23 },
      { date: '2025-01-11', views: 189, engagements: 31 },
      { date: '2025-01-12', views: 203, engagements: 28 },
      { date: '2025-01-13', views: 167, engagements: 19 },
      { date: '2025-01-14', views: 234, engagements: 42 },
      { date: '2025-01-15', views: 198, engagements: 35 },
      { date: '2025-01-16', views: 156, engagements: 21 },
    ],
    topCategories: [
      { category: 'Marketing', posts: 15, views: 4567 },
      { category: 'Technologie', posts: 12, views: 3789 },
      { category: 'Business', posts: 8, views: 2345 },
      { category: 'Lifestyle', posts: 7, views: 1876 },
    ],
  },
  performance: {
    bestDay: 'Mardi',
    bestTime: '14:00',
    avgResponseTime: '2h 15min',
    satisfactionScore: 4.2,
  },
}

// GET /api/users/me/stats - Récupérer les statistiques utilisateur
export async function GET(request: NextRequest) {
  try {
    // Authentification gérée côté backend via cookies; endpoint de démo sans vérif JWT locale

    // Simulation d'un délai pour rendre l'expérience plus réaliste
    await new Promise(resolve => setTimeout(resolve, 300))

    return NextResponse.json({
      success: true,
      data: userStats,
      message: 'Statistiques récupérées avec succès',
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error)
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
