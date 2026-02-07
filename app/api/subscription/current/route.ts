import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// Mock data pour l'abonnement actuel - à remplacer par votre BDD
const mockCurrentSubscription = {
  id: 'sub_123',
  plan: 'pro',
  status: 'active',
  billingCycle: 'monthly',
  nextBilling: '2024-02-15T10:30:00Z',
  price: 29.99,
  currency: 'EUR',
  features: [
    'unlimited_posts',
    'ai_suggestions',
    'analytics',
    'priority_support',
  ],
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    // TODO: Récupérer les informations d'abonnement depuis la BDD
    // const subscription = await getSubscriptionByUserId(session.user.id)

    return NextResponse.json(mockCurrentSubscription)
  } catch (error) {
    console.error("Erreur lors de la récupération de l'abonnement:", error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
