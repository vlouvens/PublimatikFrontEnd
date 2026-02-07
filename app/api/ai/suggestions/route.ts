import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { prisma } from '@/lib/prisma'

// Mock data for demonstration - In production, this would call an external AI API
const mockContentSuggestions = [
  {
    id: '1',
    title: 'Comment optimiser votre présence sur les réseaux sociaux',
    content:
      'Les réseaux sociaux sont devenus incontournables pour les entreprises. Voici 5 conseils pour améliorer votre stratégie...',
    category: 'Marketing',
    platform: ['FACEBOOK', 'LINKEDIN'],
    tags: ['conseils', 'réseaux sociaux', 'marketing digital'],
  },
  {
    id: '2',
    title: '10 tendances e-commerce à suivre cette année',
    content:
      'Le commerce en ligne évolue rapidement. Découvrez les principales tendances qui vont marquer le secteur...',
    category: 'E-commerce',
    platform: ['BLOG', 'LINKEDIN'],
    tags: ['e-commerce', 'tendances', 'digital'],
  },
  {
    id: '3',
    title: "Améliorer l'expérience client avec le digital",
    content:
      "L'expérience client est au cœur de la réussite. Voici comment le digital peut vous aider à la transformer...",
    category: 'Customer Experience',
    platform: ['BLOG', 'EMAIL'],
    tags: ['expérience client', 'digital', 'satisfaction'],
  },
  {
    id: '4',
    title: 'Les outils marketing indispensables pour PME',
    content:
      "Découvrez une sélection d'outils marketing accessibles et efficaces pour les petites et moyennes entreprises...",
    category: 'Outils',
    platform: ['LINKEDIN', 'TWITTER'],
    tags: ['outils', 'PME', 'marketing', 'productivité'],
  },
  {
    id: '5',
    title: 'Content marketing : créer du contenu qui convertit',
    content:
      'Le content marketing est essentiel pour attirer et convertir vos prospects. Voici une méthode éprouvée...',
    category: 'Content Marketing',
    platform: ['BLOG', 'FACEBOOK'],
    tags: ['content marketing', 'conversion', 'stratégie'],
  },
]

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session?.user?.email) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { subscription: true },
    })

    if (!user) {
      return NextResponse.json(
        { message: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    // Check API usage limits for free plan
    const userPlan = user.subscription?.plan || 'FREE'
    if (userPlan === 'FREE') {
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const apiUsageToday = await prisma.apiUsage.aggregate({
        where: {
          userId: user.id,
          endpoint: '/api/ai/suggestions',
          createdAt: {
            gte: today,
          },
        },
        _sum: {
          requestCount: true,
        },
      })

      if (
        apiUsageToday._sum.requestCount &&
        apiUsageToday._sum.requestCount >= 5
      ) {
        return NextResponse.json(
          {
            message:
              "Limite quotidienne d'utilisation de l'IA atteinte. Passez au plan Pro pour plus d'appels.",
          },
          { status: 402 }
        )
      }
    }

    const { industry, tone, platform, count = 5 } = await request.json()

    // Log API usage
    await prisma.apiUsage.create({
      data: {
        userId: user.id,
        endpoint: '/api/ai/suggestions',
        requestCount: 1,
      },
    })

    // In a real implementation, you would call an external AI API here
    // For now, we'll return filtered mock data
    let suggestions = [...mockContentSuggestions]

    // Filter by platform if specified
    if (platform && platform.length > 0) {
      suggestions = suggestions.filter(suggestion =>
        suggestion.platform.some(p => platform.includes(p))
      )
    }

    // Randomize and limit results
    suggestions = suggestions
      .sort(() => 0.5 - Math.random())
      .slice(0, Math.min(count, 10))

    // Simulate API processing time
    await new Promise(resolve => setTimeout(resolve, 1000))

    return NextResponse.json({
      suggestions,
      metadata: {
        industry: industry || 'général',
        tone: tone || 'professionnel',
        platform: platform || ['tous'],
        count: suggestions.length,
      },
    })
  } catch (error) {
    console.error('AI suggestions error:', error)
    return NextResponse.json(
      { message: 'Erreur lors de la génération de suggestions' },
      { status: 500 }
    )
  }
}
