'use client'

import { useState } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  CreditCard,
  Calendar,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  Receipt,
  Settings,
  AlertTriangle,
  Download,
  Crown,
  Star,
  Infinity,
} from 'lucide-react'
import { useI18n } from '@/components/providers/InternationalizationProvider'
import { useSubscription } from '@/hooks/useSubscription'

interface Plan {
  id: string
  name: string
  price: string
  description: string
  features: string[]
  popular?: boolean
}

interface BillingHistory {
  id: string
  date: string
  amount: string
  status: 'paid' | 'pending' | 'failed'
  invoice: string
}

export function SubscriptionManagement() {
  const { t } = useI18n()
  const {
    subscription,
    billingHistory,
    loading,
    error,
    changeSubscription,
    cancelSubscription,
  } = useSubscription()

  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [changingPlan, setChangingPlan] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<string>('')
  const [billingCycle, setBillingCycle] = useState<string>('monthly')

  const plans: Plan[] = [
    {
      id: 'free',
      name: t('subscription.plans.free.name'),
      price: '0€',
      description: t('subscription.plans.free.description'),
      features: ['5 posts par mois', '1 plateforme', 'Support par email'],
    },
    {
      id: 'pro',
      name: t('subscription.plans.pro.name'),
      price: '29€',
      description: t('subscription.plans.pro.description'),
      features: [
        'Posts illimités',
        'Toutes les plateformes',
        'Analyses avancées',
        'Support prioritaire',
      ],
      popular: true,
    },
    {
      id: 'business',
      name: t('subscription.plans.business.name'),
      price: '99€',
      description: t('subscription.plans.business.description'),
      features: [
        'Tout du plan Pro',
        'Collaboration équipe',
        'Rapports white-label',
        'Support dédié',
      ],
    },
    {
      id: 'enterprise',
      name: t('subscription.plans.enterprise.name'),
      price: 'Sur mesure',
      description: t('subscription.plans.enterprise.description'),
      features: [
        'Tout du plan Business',
        'Intégrations personnalisées',
        'Garantie SLA',
        'Account manager',
      ],
    },
  ]

  // Fonctions pour gérer les changements
  const handlePlanChange = async (planId: string) => {
    setChangingPlan(true)
    const result = await changeSubscription(planId, billingCycle)
    if (result.success) {
      // Success toast could be added here
      console.log(result.message)
    } else {
      // Error toast could be added here
      console.error(result.message)
    }
    setChangingPlan(false)
  }

  const handleCancelSubscription = async () => {
    const result = await cancelSubscription()
    if (result.success) {
      setShowCancelDialog(false)
      // Success toast could be added here
      console.log(result.message)
    } else {
      // Error toast could be added here
      console.error(result.message)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getCurrentPlan = () =>
    plans.find(plan => plan.id === subscription?.plan)
  const currentPlan = subscription?.plan || 'free'
  const current = getCurrentPlan()

  return (
    <div className='space-y-6'>
      {/* Statut actuel de l'abonnement */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <CreditCard size={20} />
            {t('subscription.management.current_status')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className='flex items-center justify-center py-8'>
              <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600'></div>
            </div>
          ) : subscription ? (
            <>
              <div className='flex items-center justify-between mb-4'>
                <div>
                  <h3 className='text-xl font-semibold flex items-center gap-2'>
                    Plan {current?.name}
                    {current?.popular && (
                      <Badge variant='default' className='bg-blue-600'>
                        Populaire
                      </Badge>
                    )}
                    {subscription.status === 'cancelled' && (
                      <Badge
                        variant='outline'
                        className='text-red-600 border-red-200'
                      >
                        Annulé
                      </Badge>
                    )}
                  </h3>
                  <p className='text-gray-600'>{current?.description}</p>
                  <p className='text-2xl font-bold mt-2'>
                    {subscription.price}€
                    <span className='text-sm font-normal text-gray-500'>
                      /{subscription.billingCycle === 'monthly' ? 'mois' : 'an'}
                    </span>
                  </p>
                </div>
                <div className='text-right'>
                  <p className='text-sm text-gray-600'>
                    {subscription.status === 'cancelled'
                      ? 'Expire le'
                      : t('subscription.renewsOn') || 'Renouvelle le'}
                  </p>
                  <p className='font-medium'>
                    {new Date(
                      subscription.status === 'cancelled'
                        ? subscription.expiresAt || subscription.nextBilling
                        : subscription.nextBilling
                    ).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>

              <div className='mb-4'>
                <h4 className='font-medium mb-2'>
                  {t('subscription.features') || 'Fonctionnalités'}
                </h4>
                <ul className='space-y-1'>
                  {current?.features.map((feature, index) => (
                    <li key={index} className='flex items-center gap-2 text-sm'>
                      <Check size={16} className='text-green-600' />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className='flex gap-2'>
                {subscription.status !== 'cancelled' && (
                  <Button
                    variant='outline'
                    onClick={() => setShowCancelDialog(true)}
                    className='text-red-600 hover:text-red-700'
                    disabled={loading}
                  >
                    <X size={16} className='mr-2' />
                    {t('subscription.cancelSubscription') ||
                      "Annuler l'abonnement"}
                  </Button>
                )}
              </div>
            </>
          ) : (
            <div className='text-center py-8'>
              <p className='text-gray-600'>
                Aucune information d'abonnement trouvée
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Comparaison des plans */}
      <Card>
        <CardHeader>
          <CardTitle>{t('subscription.management.plan_comparison')}</CardTitle>
          <CardDescription>
            Comparez les fonctionnalités et choisissez le plan qui vous convient
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
            {plans.map(plan => (
              <div
                key={plan.id}
                className={`relative p-4 border rounded-lg transition-all ${
                  plan.id === currentPlan
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                } ${plan.popular ? 'ring-2 ring-blue-200' : ''}`}
              >
                {plan.popular && (
                  <Badge className='absolute -top-2 left-1/2 transform -translate-x-1/2 bg-blue-600'>
                    Populaire
                  </Badge>
                )}

                <div className='text-center mb-4'>
                  <h3 className='font-semibold text-lg'>{plan.name}</h3>
                  <p className='text-2xl font-bold mt-2'>
                    {plan.price}
                    {plan.id !== 'free' && plan.id !== 'enterprise' && (
                      <span className='text-sm font-normal text-gray-500'>
                        /mois
                      </span>
                    )}
                  </p>
                  <p className='text-sm text-gray-600 mt-1'>
                    {plan.description}
                  </p>
                </div>

                <ul className='space-y-2 mb-4'>
                  {plan.features.map((feature, index) => (
                    <li key={index} className='flex items-center gap-2 text-sm'>
                      <Check
                        size={14}
                        className='text-green-600 flex-shrink-0'
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  className='w-full'
                  variant={plan.id === currentPlan ? 'outline' : 'default'}
                  disabled={plan.id === currentPlan || loading || changingPlan}
                  onClick={() => handlePlanChange(plan.id)}
                >
                  {changingPlan ? (
                    'Changement...'
                  ) : plan.id === currentPlan ? (
                    'Plan actuel'
                  ) : (
                    <>Passer au plan {plan.name}</>
                  )}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Informations de facturation */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Receipt size={20} />
            {t('subscription.billing.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
            <div>
              <h4 className='font-medium mb-2'>
                {t('subscription.billing.method')}
              </h4>
              <div className='flex items-center gap-3 p-3 border rounded-lg'>
                <CreditCard size={20} className='text-gray-400' />
                <div>
                  <p className='font-medium'>•••• •••• •••• 4242</p>
                  <p className='text-sm text-gray-600'>Expire 12/25</p>
                </div>
                <Button variant='outline' size='sm' className='ml-auto'>
                  <Settings size={16} />
                </Button>
              </div>
            </div>

            <div>
              <h4 className='font-medium mb-2'>
                {t('subscription.billing.nextBilling')}
              </h4>
              <div className='p-3 border rounded-lg'>
                <div className='flex items-center justify-between'>
                  <span>Plan {current?.name}</span>
                  <span className='font-medium'>{current?.price}</span>
                </div>
                <p className='text-sm text-gray-600 mt-1'>15 février 2024</p>
              </div>
            </div>
          </div>

          <Separator className='my-6' />

          <div>
            <h4 className='font-medium mb-4'>
              {t('subscription.billing.history')}
            </h4>
            <div className='space-y-3'>
              {billingHistory.map(item => (
                <div
                  key={item.id}
                  className='flex items-center justify-between p-3 border rounded-lg'
                >
                  <div className='flex items-center gap-3'>
                    <Calendar size={16} className='text-gray-400' />
                    <div>
                      <p className='font-medium'>
                        {item.plan} - {item.period}
                      </p>
                      <p className='text-sm text-gray-600'>
                        {new Date(item.date).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                  <div className='flex items-center gap-3'>
                    <span className='font-medium'>{item.amount}€</span>
                    <Badge
                      variant='outline'
                      className={getStatusColor(item.status)}
                    >
                      {t(`subscription.billing.${item.status}`)}
                    </Badge>
                    {item.downloadUrl && (
                      <Button variant='outline' size='sm'>
                        <Download className='h-4 w-4 mr-2' />
                        Télécharger
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dialog de confirmation d'annulation */}
      {showCancelDialog && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <Card className='w-full max-w-md mx-4'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-red-600'>
                <AlertTriangle size={20} />
                Annuler l'abonnement
              </CardTitle>
              <CardDescription>
                Êtes-vous sûr de vouloir annuler votre abonnement ? Cette action
                ne peut pas être annulée.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='flex justify-end gap-2'>
                <Button
                  variant='outline'
                  onClick={() => setShowCancelDialog(false)}
                  disabled={loading}
                >
                  {t('common.cancel')}
                </Button>
                <Button
                  variant='destructive'
                  onClick={handleCancelSubscription}
                  disabled={loading}
                >
                  {loading ? 'Annulation...' : "Confirmer l'annulation"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
