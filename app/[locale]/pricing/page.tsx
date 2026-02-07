import { MarketingLayout } from '@/components/marketing/layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { CheckCircle, X, ArrowRight, Star } from 'lucide-react'

interface PricingPageProps {
  params: { locale: 'fr' | 'en' }
}

const content = {
  fr: {
    hero: {
      title: 'Tarifs transparents',
      subtitle: 'sans surprise',
      description:
        "Commencez gratuitement et évoluez selon vos besoins. Pas de frais cachés, pas d'engagement.",
    },
    billing: {
      monthly: 'Mensuel',
      yearly: 'Annuel',
      save: 'Économisez 20%',
    },
    plans: [
      {
        name: 'Gratuit',
        price: { monthly: 0, yearly: 0 },
        description: 'Parfait pour commencer',
        popular: false,
        features: [
          '10 publications par mois',
          '1 plateforme sociale',
          'Calendrier de base',
          '5 idées IA par mois',
          'Analytics basiques',
          'Support email',
        ],
        limitations: [
          'Pas de publication automatique',
          "Pas de collaboration d'équipe",
          "Pas d'intégrations avancées",
        ],
        cta: 'Commencer gratuitement',
      },
      {
        name: 'Pro',
        price: { monthly: 29, yearly: 232 },
        description: 'Pour les entrepreneurs sérieux',
        popular: true,
        features: [
          'Publications illimitées',
          'Toutes les plateformes sociales',
          'Calendrier avancé avec automatisation',
          'Idées IA illimitées',
          'Analytics complètes',
          "Collaboration d'équipe (5 membres)",
          'Publication automatique',
          'Toutes les intégrations',
          'Support prioritaire',
          'Templates personnalisés',
        ],
        limitations: [],
        cta: 'Essai gratuit 14 jours',
      },
      {
        name: 'Entreprise',
        price: { monthly: 99, yearly: 950 },
        description: 'Pour les équipes et agences',
        popular: false,
        features: [
          'Tout du plan Pro',
          'Équipes illimitées',
          'Comptes clients multiples',
          'Marque blanche disponible',
          'API personnalisée',
          'Manager de compte dédié',
          'Formation personnalisée',
          'SLA garantie 99.9%',
        ],
        limitations: [],
        cta: 'Contactez-nous',
      },
    ],
    faq: {
      title: 'Questions fréquentes',
      items: [
        {
          question: 'Puis-je changer de plan à tout moment ?',
          answer:
            'Oui, vous pouvez upgrader ou downgrader votre plan à tout moment. Les changements prennent effet immédiatement.',
        },
        {
          question: 'Y a-t-il un engagement de durée ?',
          answer:
            'Aucun engagement. Vous pouvez annuler votre abonnement à tout moment. Pas de frais de résiliation.',
        },
        {
          question: "Que se passe-t-il après l'essai gratuit ?",
          answer:
            "Après 14 jours, vous passez automatiquement au plan gratuit. Aucune carte bancaire n'est requise pour l'essai.",
        },
        {
          question: 'Proposez-vous des remises pour les ONG ?',
          answer:
            'Oui, nous offrons 50% de réduction sur tous nos plans pour les organisations à but non lucratif.',
        },
      ],
    },
    cta: {
      title: 'Prêt à faire grandir votre entreprise ?',
      description:
        "Rejoignez des milliers d'entrepreneurs qui font confiance à Publimatik.",
      button: 'Commencer maintenant',
    },
  },
  en: {
    hero: {
      title: 'Transparent pricing',
      subtitle: 'no surprises',
      description:
        'Start free and scale as you grow. No hidden fees, no commitment required.',
    },
    billing: {
      monthly: 'Monthly',
      yearly: 'Yearly',
      save: 'Save 20%',
    },
    plans: [
      {
        name: 'Free',
        price: { monthly: 0, yearly: 0 },
        description: 'Perfect to get started',
        popular: false,
        features: [
          '10 posts per month',
          '1 social platform',
          'Basic calendar',
          '5 AI ideas per month',
          'Basic analytics',
          'Email support',
        ],
        limitations: [
          'No automatic publishing',
          'No team collaboration',
          'No advanced integrations',
        ],
        cta: 'Get started free',
      },
      {
        name: 'Pro',
        price: { monthly: 29, yearly: 232 },
        description: 'For serious entrepreneurs',
        popular: true,
        features: [
          'Unlimited posts',
          'All social platforms',
          'Advanced calendar with automation',
          'Unlimited AI ideas',
          'Complete analytics',
          'Team collaboration (5 members)',
          'Automatic publishing',
          'All integrations',
          'Priority support',
          'Custom templates',
        ],
        limitations: [],
        cta: '14-day free trial',
      },
      {
        name: 'Enterprise',
        price: { monthly: 99, yearly: 950 },
        description: 'For teams and agencies',
        popular: false,
        features: [
          'Everything in Pro',
          'Unlimited teams',
          'Multiple client accounts',
          'White label available',
          'Custom API',
          'Dedicated account manager',
          'Custom training',
          '99.9% SLA guarantee',
        ],
        limitations: [],
        cta: 'Contact us',
      },
    ],
    faq: {
      title: 'Frequently asked questions',
      items: [
        {
          question: 'Can I change plans anytime?',
          answer:
            'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.',
        },
        {
          question: 'Is there a contract commitment?',
          answer:
            'No commitment. You can cancel your subscription anytime. No cancellation fees.',
        },
        {
          question: 'What happens after the free trial?',
          answer:
            'After 14 days, you automatically switch to the free plan. No credit card required for the trial.',
        },
        {
          question: 'Do you offer discounts for nonprofits?',
          answer:
            'Yes, we offer 50% discount on all our plans for nonprofit organizations.',
        },
      ],
    },
    cta: {
      title: 'Ready to grow your business?',
      description: 'Join thousands of entrepreneurs who trust Publimatik.',
      button: 'Start now',
    },
  },
}

export default function PricingPage({ params }: PricingPageProps) {
  const locale = params?.locale || 'fr'
  const t = content[locale]

  return (
    <MarketingLayout locale={locale}>
      {/* Hero Section */}
      <section className='py-20 bg-gradient-to-br from-blue-50 via-white to-purple-50'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='text-center max-w-3xl mx-auto'>
            <h1 className='text-4xl md:text-5xl font-bold text-gray-900 mb-6'>
              {t.hero.title}{' '}
              <span className='text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600'>
                {t.hero.subtitle}
              </span>
            </h1>
            <p className='text-xl text-gray-600'>{t.hero.description}</p>
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className='py-20 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          {/* Billing Toggle */}
          <div className='flex justify-center mb-16'>
            <div className='bg-gray-100 p-1 rounded-lg flex'>
              <button className='px-4 py-2 rounded-md text-sm font-medium bg-white shadow-sm'>
                {t.billing.monthly}
              </button>
              <button className='px-4 py-2 rounded-md text-sm font-medium text-gray-600 relative'>
                {t.billing.yearly}
                <span className='absolute -top-2 -right-1 bg-green-500 text-white text-xs px-1 rounded'>
                  {t.billing.save}
                </span>
              </button>
            </div>
          </div>

          {/* Plans Grid */}
          <div className='grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto'>
            {t.plans.map((plan, index) => (
              <Card
                key={index}
                className={`relative p-8 ${
                  plan.popular
                    ? 'border-2 border-blue-500 shadow-xl scale-105'
                    : 'border border-gray-200'
                }`}
              >
                {plan.popular && (
                  <div className='absolute -top-4 left-1/2 transform -translate-x-1/2'>
                    <span className='bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center'>
                      <Star className='h-4 w-4 mr-1' />
                      Populaire
                    </span>
                  </div>
                )}

                <div className='text-center mb-8'>
                  <h3 className='text-2xl font-bold text-gray-900 mb-2'>
                    {plan.name}
                  </h3>
                  <p className='text-gray-600 mb-4'>{plan.description}</p>
                  <div className='mb-4'>
                    <span className='text-4xl font-bold text-gray-900'>
                      {plan.price.monthly}€
                    </span>
                    <span className='text-gray-600'>/mois</span>
                  </div>
                </div>

                <div className='space-y-4 mb-8'>
                  {plan.features.map((feature, featureIndex) => (
                    <div
                      key={featureIndex}
                      className='flex items-start space-x-3'
                    >
                      <CheckCircle className='h-5 w-5 text-green-500 mt-0.5 flex-shrink-0' />
                      <span className='text-gray-700 text-sm'>{feature}</span>
                    </div>
                  ))}
                  {plan.limitations.map((limitation, limitationIndex) => (
                    <div
                      key={limitationIndex}
                      className='flex items-start space-x-3'
                    >
                      <X className='h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0' />
                      <span className='text-gray-500 text-sm'>
                        {limitation}
                      </span>
                    </div>
                  ))}
                </div>

                <Button
                  className={`w-full ${
                    plan.popular
                      ? 'bg-blue-600 hover:bg-blue-700'
                      : 'bg-gray-900 hover:bg-gray-800'
                  }`}
                  asChild
                >
                  <Link
                    href={plan.name === 'Entreprise' ? '/contact' : '/register'}
                  >
                    {plan.cta}
                  </Link>
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className='py-20 bg-gray-50'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='max-w-3xl mx-auto'>
            <h2 className='text-3xl md:text-4xl font-bold text-gray-900 text-center mb-16'>
              {t.faq.title}
            </h2>
            <div className='space-y-6'>
              {t.faq.items.map((item, index) => (
                <Card key={index} className='p-6'>
                  <h3 className='text-lg font-semibold text-gray-900 mb-2'>
                    {item.question}
                  </h3>
                  <p className='text-gray-600'>{item.answer}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className='py-20 bg-gradient-to-r from-blue-600 to-purple-600'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8 text-center'>
          <h2 className='text-3xl md:text-4xl font-bold text-white mb-4'>
            {t.cta.title}
          </h2>
          <p className='text-xl text-blue-100 mb-8 max-w-2xl mx-auto'>
            {t.cta.description}
          </p>
          <Link
            href='/register'
            className='inline-flex items-center justify-center gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 h-11 rounded-md px-8 py-3 text-lg font-medium shadow-sm transition-colors'
          >
            {t.cta.button}
            <ArrowRight className='ml-2 h-5 w-5' />
          </Link>
        </div>
      </section>
    </MarketingLayout>
  )
}
