import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const { reason } = await request.json()

    // TODO: Logique d'annulation d'abonnement
    // - Marquer l'abonnement comme annulé
    // - Définir la date d'expiration (fin de la période payée)
    // - Envoyer email de confirmation
    // - Logger la raison de l'annulation pour les stats

    // Mock response
    const cancelledSubscription = {
      id: 'sub_123',
      plan: 'pro',
      status: 'cancelled',
      billingCycle: 'monthly',
      cancelledAt: new Date().toISOString(),
      expiresAt: '2024-02-15T10:30:00Z', // Fin de la période payée
      reason: reason || 'Non spécifié',
    }

    return NextResponse.json({
      success: true,
      subscription: cancelledSubscription,
      message: "Abonnement annulé. Il restera actif jusqu'au 15 février 2024.",
    })
  } catch (error) {
    console.error("Erreur lors de l'annulation:", error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
