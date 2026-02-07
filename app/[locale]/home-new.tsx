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
  },
}

export default function HomePage({ params }: HomePageProps) {
  const locale = params?.locale || 'fr'
  const t = content[locale]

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
                  className='inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 rounded-md px-8 py-3 text-lg font-medium shadow transition-colors'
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
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
