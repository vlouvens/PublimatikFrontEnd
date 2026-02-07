import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const { planId, billingCycle } = await request.json()

    if (!planId || !billingCycle) {
      return NextResponse.json(
        { error: 'Plan ID et cycle de facturation requis' },
        { status: 400 }
      )
    }

    // TODO: Logique de changement d'abonnement
    // - Validation du plan
    // - Calcul des coûts
    // - Intégration avec le système de paiement (Stripe, etc.)
    // - Mise à jour en BDD

    // Mock response
    const updatedSubscription = {
      id: 'sub_123',
      plan: planId,
      status: 'active',
      billingCycle,
      nextBilling: new Date(
        Date.now() + 30 * 24 * 60 * 60 * 1000
      ).toISOString(),
      price: planId === 'pro' ? 29.99 : planId === 'business' ? 99.99 : 299.99,
      currency: 'EUR',
      changeEffective: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      subscription: updatedSubscription,
      message: 'Abonnement mis à jour avec succès',
    })
  } catch (error) {
    console.error("Erreur lors du changement d'abonnement:", error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
