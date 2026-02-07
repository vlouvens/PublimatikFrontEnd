import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { MarketingLayout } from '@/components/marketing/layout'
import {
  Calendar,
  Lightbulb,
  BarChart3,
  Zap,
  Users,
  Clock,
  CheckCircle,
  ArrowRight,
  Star,
} from 'lucide-react'

interface HomePageProps {
  params: { locale: 'fr' | 'en' }
}

const content = {
  fr: {
    hero: {
      title: 'Gérez votre marketing',
      subtitle: 'comme un pro',
      description:
        'Publimatik aide les petites entreprises à planifier, créer et publier du contenu marketing efficace. Plus de stress, plus de pages blanches - juste des résultats.',
      cta: 'Commencer gratuitement',
      ctaSecondary: 'Voir la démo',
      trustedBy: 'Utilisé par plus de 1000+ entrepreneurs',
    },
    features: {
      title: 'Tout ce dont vous avez besoin',
      subtitle: 'Une solution complète pour votre marketing',
      items: [
        {
          icon: Calendar,
          title: 'Planification intelligente',
          description:
            'Organisez vos publications avec un calendrier intuitif et des rappels automatiques.',
        },
        {
          icon: Lightbulb,
          title: 'Idées automatiques',
          description:
            "L'IA génère des idées de contenu personnalisées pour votre secteur.",
        },
        {
          icon: BarChart3,
          title: 'Analytics simples',
          description:
            'Suivez vos performances avec des métriques claires et actionnables.',
        },
        {
          icon: Zap,
          title: 'Publication multi-plateformes',
          description:
            'Publiez simultanément sur Facebook, Instagram, LinkedIn et Twitter.',
        },
        {
          icon: Users,
          title: "Gestion d'équipe",
          description: 'Collaborez facilement avec votre équipe et clients.',
        },
        {
          icon: Clock,
          title: 'Gain de temps',
          description: 'Économisez 5h par semaine sur votre marketing digital.',
        },
      ],
    },
    benefits: {
      title: 'Pourquoi choisir Publimatik ?',
      items: [
        "Interface intuitive sans courbe d'apprentissage",
        'IA spécialisée pour les petites entreprises',
        'Support client réactif en français',
        'Prix transparent sans frais cachés',
        'Intégrations avec vos outils favoris',
        'Sécurité et confidentialité garanties',
      ],
    },
    testimonials: {
      title: 'Ce que disent nos clients',
      items: [
        {
          name: 'Marie Dubois',
          role: 'Propriétaire, Café Le Coin',
          content:
            'Publimatik a transformé ma présence en ligne. Je gagne 3h par semaine et mes ventes ont augmenté de 30% !',
        },
        {
          name: 'Pierre Martin',
          role: 'Consultant RH',
          content:
            "Enfin un outil simple ! Les idées générées par l'IA sont parfaites pour mon secteur.",
        },
        {
          name: 'Sophie Laurent',
          role: 'Coach sportif',
          content:
            "Le calendrier de publication m'aide à rester régulière. Mes clients adorent mes posts !",
        },
      ],
    },
    cta: {
      title: 'Prêt à transformer votre marketing ?',
      description:
        "Rejoignez des milliers d'entrepreneurs qui font confiance à Publimatik.",
      button: 'Commencer maintenant',
    },
  },
  en: {
    hero: {
      title: 'Manage your marketing',
      subtitle: 'like a pro',
      description:
        'Publimatik helps small businesses plan, create and publish effective marketing content. No more stress, no more blank pages - just results.',
      cta: 'Get started free',
      ctaSecondary: 'Watch demo',
      trustedBy: 'Trusted by 1000+ entrepreneurs',
    },
    features: {
      title: 'Everything you need',
      subtitle: 'A complete solution for your marketing',
      items: [
        {
          icon: Calendar,
          title: 'Smart scheduling',
          description:
            'Organize your posts with an intuitive calendar and automatic reminders.',
        },
        {
          icon: Lightbulb,
          title: 'Automatic ideas',
          description:
            'AI generates personalized content ideas for your industry.',
        },
        {
          icon: BarChart3,
          title: 'Simple analytics',
          description:
            'Track your performance with clear and actionable metrics.',
        },
        {
          icon: Zap,
          title: 'Multi-platform publishing',
          description:
            'Publish simultaneously on Facebook, Instagram, LinkedIn and Twitter.',
        },
        {
          icon: Users,
          title: 'Team management',
          description: 'Collaborate easily with your team and clients.',
        },
        {
          icon: Clock,
          title: 'Time saving',
          description: 'Save 5 hours per week on your digital marketing.',
        },
      ],
    },
    benefits: {
      title: 'Why choose Publimatik?',
      items: [
        'Intuitive interface with no learning curve',
        'AI specialized for small businesses',
        'Responsive customer support',
        'Transparent pricing with no hidden fees',
        'Integrations with your favorite tools',
        'Security and privacy guaranteed',
      ],
    },
    testimonials: {
      title: 'What our customers say',
      items: [
        {
          name: 'Mary Johnson',
          role: 'Owner, Corner Café',
          content:
            'Publimatik transformed my online presence. I save 3 hours per week and my sales increased by 30%!',
        },
        {
          name: 'Peter Smith',
          role: 'HR Consultant',
          content:
            'Finally a simple tool! The AI-generated ideas are perfect for my industry.',
        },
        {
          name: 'Sarah Wilson',
          role: 'Fitness Coach',
          content:
            'The publishing calendar helps me stay consistent. My clients love my posts!',
        },
      ],
    },
    cta: {
      title: 'Ready to transform your marketing?',
      description: 'Join thousands of entrepreneurs who trust Publimatik.',
      button: 'Start now',
    },
  },
}

export default function HomePage({ params }: HomePageProps) {
  const locale = params?.locale || 'fr'
  const t = content[locale] || content['fr'] // Fallback sur le français

  if (!t) {
    return <div>Loading...</div>
  }

  return (
    <MarketingLayout locale={locale}>
      {/* Hero Section */}
      <section className='relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32'>
          <div className='grid lg:grid-cols-2 gap-12 items-center'>
            <div className='text-center lg:text-left'>
              <h1 className='text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6'>
                {t.hero.title}{' '}
                <span className='text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600'>
                  {t.hero.subtitle}
                </span>
              </h1>
              <p className='text-xl text-gray-600 mb-8 max-w-2xl'>
                {t.hero.description}
              </p>
              <div className='flex flex-col sm:flex-row gap-4 justify-center lg:justify-start'>
                <Link
                  href='/register'
                  className='inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 rounded-md px-8 py-3 text-lg font-medium transition-colors'
                >
                  {t.hero.cta}
                  <ArrowRight className='ml-2 h-5 w-5' />
                </Link>
                <Button
                  size='lg'
                  variant='outline'
                  className='text-lg px-8 py-3'
                >
                  {t.hero.ctaSecondary}
                </Button>
              </div>
              <p className='text-sm text-gray-500 mt-6'>{t.hero.trustedBy}</p>
            </div>
            <div className='relative'>
              <div className='relative z-10 bg-white rounded-2xl shadow-2xl p-6'>
                <div className='aspect-video bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center'>
                  <div className='text-center'>
                    <Calendar className='h-16 w-16 text-blue-600 mx-auto mb-4' />
                    <p className='text-gray-600 font-medium'>
                      Interface Publimatik
                    </p>
                  </div>
                </div>
              </div>
              {/* Floating elements */}
              <div className='absolute -top-4 -right-4 w-20 h-20 bg-yellow-400 rounded-full opacity-20'></div>
              <div className='absolute -bottom-4 -left-4 w-16 h-16 bg-purple-400 rounded-full opacity-20'></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id='features' className='py-20 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='text-center mb-16'>
            <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-4'>
              {t.features.title}
            </h2>
            <p className='text-xl text-gray-600 max-w-2xl mx-auto'>
              {t.features.subtitle}
            </p>
          </div>
          <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-8'>
            {t.features.items.map((feature, index) => {
              const Icon = feature.icon
              return (
                <Card
                  key={index}
                  className='p-6 hover:shadow-lg transition-shadow'
                >
                  <div className='w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4'>
                    <Icon className='h-6 w-6 text-blue-600' />
                  </div>
                  <h3 className='text-xl font-semibold text-gray-900 mb-2'>
                    {feature.title}
                  </h3>
                  <p className='text-gray-600'>{feature.description}</p>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className='py-20 bg-gray-50'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='grid lg:grid-cols-2 gap-12 items-center'>
            <div>
              <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-8'>
                {t.benefits.title}
              </h2>
              <div className='space-y-4'>
                {t.benefits.items.map((benefit, index) => (
                  <div key={index} className='flex items-start space-x-3'>
                    <CheckCircle className='h-6 w-6 text-green-500 mt-0.5 flex-shrink-0' />
                    <p className='text-gray-700'>{benefit}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className='bg-white rounded-2xl shadow-xl p-8'>
              <div className='aspect-square bg-gradient-to-br from-green-100 to-blue-100 rounded-lg flex items-center justify-center'>
                <div className='text-center'>
                  <BarChart3 className='h-24 w-24 text-green-600 mx-auto mb-4' />
                  <p className='text-gray-600 font-medium'>
                    Résultats garantis
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className='py-20 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='text-center mb-16'>
            <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-4'>
              {t.testimonials.title}
            </h2>
          </div>
          <div className='grid md:grid-cols-3 gap-8'>
            {t.testimonials.items.map((testimonial, index) => (
              <Card key={index} className='p-6'>
                <div className='flex mb-4'>
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className='h-5 w-5 text-yellow-400 fill-current'
                    />
                  ))}
                </div>
                <p className='text-gray-600 mb-4 italic'>
                  "{testimonial.content}"
                </p>
                <div>
                  <p className='font-semibold text-gray-900'>
                    {testimonial.name}
                  </p>
                  <p className='text-sm text-gray-500'>{testimonial.role}</p>
                </div>
              </Card>
            ))}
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
