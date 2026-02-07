import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// Mock data pour l'historique de facturation
const mockBillingHistory = [
  {
    id: 'inv_001',
    date: '2024-01-15T10:30:00Z',
    plan: 'Pro',
    amount: 29.99,
    currency: 'EUR',
    status: 'paid',
    period: '15 Jan 2024 - 14 Feb 2024',
    downloadUrl: '/api/invoices/inv_001/download',
  },
  {
    id: 'inv_002',
    date: '2023-12-15T10:30:00Z',
    plan: 'Pro',
    amount: 29.99,
    currency: 'EUR',
    status: 'paid',
    period: '15 Dec 2023 - 14 Jan 2024',
    downloadUrl: '/api/invoices/inv_002/download',
  },
  {
    id: 'inv_003',
    date: '2023-11-15T10:30:00Z',
    plan: 'Free',
    amount: 0,
    currency: 'EUR',
    status: 'paid',
    period: '15 Nov 2023 - 14 Dec 2023',
    downloadUrl: null,
  },
]

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    // TODO: Récupérer l'historique de facturation depuis la BDD
    // const billingHistory = await getBillingHistoryByUserId(session.user.id)

    return NextResponse.json(mockBillingHistory)
  } catch (error) {
    console.error("Erreur lors de la récupération de l'historique:", error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
