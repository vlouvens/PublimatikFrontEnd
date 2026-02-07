import { useState, useEffect } from 'react'

interface Subscription {
  id: string
  plan: string
  status: string
  billingCycle: string
  nextBilling: string
  price: number
  currency: string
  features: string[]
  cancelledAt?: string
  expiresAt?: string
}

interface BillingRecord {
  id: string
  date: string
  plan: string
  amount: number
  currency: string
  status: string
  period: string
  downloadUrl: string | null
}

export const useSubscription = () => {
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [billingHistory, setBillingHistory] = useState<BillingRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Récupérer l'abonnement actuel
  const fetchCurrentSubscription = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/subscription/current')

      if (!response.ok) {
        throw new Error("Erreur lors de la récupération de l'abonnement")
      }

      const data = await response.json()
      setSubscription(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  // Récupérer l'historique de facturation
  const fetchBillingHistory = async () => {
    try {
      const response = await fetch('/api/subscription/billing')

      if (!response.ok) {
        throw new Error("Erreur lors de la récupération de l'historique")
      }

      const data = await response.json()
      setBillingHistory(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
    }
  }

  // Changer d'abonnement
  const changeSubscription = async (planId: string, billingCycle: string) => {
    try {
      setLoading(true)
      const response = await fetch('/api/subscription/change', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ planId, billingCycle }),
      })

      if (!response.ok) {
        throw new Error("Erreur lors du changement d'abonnement")
      }

      const data = await response.json()
      setSubscription(data.subscription)
      return { success: true, message: data.message }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Une erreur est survenue'
      setError(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  // Annuler l'abonnement
  const cancelSubscription = async (reason?: string) => {
    try {
      setLoading(true)
      const response = await fetch('/api/subscription/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
      })

      if (!response.ok) {
        throw new Error("Erreur lors de l'annulation")
      }

      const data = await response.json()
      setSubscription(data.subscription)
      return { success: true, message: data.message }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Une erreur est survenue'
      setError(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  // Réactiver l'abonnement
  const reactivateSubscription = async () => {
    try {
      setLoading(true)
      // TODO: Implémenter la réactivation
      return { success: true, message: 'Abonnement réactivé avec succès' }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Une erreur est survenue'
      setError(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCurrentSubscription()
    fetchBillingHistory()
  }, [])

  return {
    subscription,
    billingHistory,
    loading,
    error,
    refetch: fetchCurrentSubscription,
    changeSubscription,
    cancelSubscription,
    reactivateSubscription,
  }
}
