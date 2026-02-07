import { generateSEOMetadata, siteVitrineMeta } from '@/lib/seo-config'
import { MarketingLayout } from '@/components/marketing/layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckIcon, SparklesIcon, BarChart3Icon, CalendarIcon, ShareIcon, BotIcon } from 'lucide-react'

interface FeatureCardProps {
  icon: React.ReactNode
  title: string
  description: string
  badge?: string
}

function FeatureCard({ icon, title, description, badge }: FeatureCardProps) {
  return (
    <Card className="relative overflow-hidden group hover:shadow-lg transition-shadow">
      {badge && (
        <Badge className="absolute top-4 right-4 bg-gradient-to-r from-purple-600 to-pink-600">
          {badge}
        </Badge>
      )}
      <CardHeader>
        <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-base leading-relaxed">
          {description}
        </CardDescription>
      </CardContent>
    </Card>
  )
}

interface FeaturesPageProps {
  params: { locale: 'fr' | 'en' }
}

const content = {
  fr: {
    hero: {
      title: 'Fonctionnalités puissantes',
      subtitle: 'pour les entrepreneurs ambitieux',
      description:
        'Découvrez tous les outils dont vous avez besoin pour transformer votre marketing digital et faire grandir votre entreprise.',
    },
    features: {
      main: [
        {
          icon: Calendar,
          title: 'Calendrier de publication intelligent',
          description:
            'Planifiez vos contenus sur plusieurs semaines avec notre calendrier visuel intuitif.',
          benefits: [
            'Vue mensuelle et hebdomadaire',
            'Glisser-déposer pour reorganiser',
            'Rappels automatiques',
            'Synchronisation avec vos calendriers',
          ],
        },
        {
          icon: Lightbulb,
          title: "Générateur d'idées IA",
          description:
            'Notre intelligence artificielle génère des idées de contenu personnalisées pour votre secteur.',
          benefits: [
            'Idées adaptées à votre niche',
            'Tendances du moment',
            'Suggestions de hashtags',
            'Templates de posts prêts',
          ],
        },
        {
          icon: BarChart3,
          title: 'Analyses et performances',
          description:
            "Suivez l'impact de vos publications avec des métriques claires et actionnables.",
          benefits: [
            'Engagement par plateforme',
            'Meilleurs moments de publication',
            'Croissance des followers',
            'ROI de votre contenu',
          ],
        },
        {
          icon: Zap,
          title: 'Publication multi-plateformes',
          description:
            'Publiez simultanément sur toutes vos plateformes sociales en un seul clic.',
          benefits: [
            'Facebook, Instagram, LinkedIn, Twitter',
            'Adaptation automatique des formats',
            'Publication immédiate ou programmée',
            'Gestion des images et vidéos',
          ],
        },
      ],
      additional: [
        {
          icon: Users,
          title: "Collaboration d'équipe",
          description:
            'Travaillez en équipe avec des rôles et permissions personnalisés.',
        },
        {
          icon: Clock,
          title: 'Automatisation intelligente',
          description:
            'Configurez des règles pour automatiser vos tâches répétitives.',
        },
        {
          icon: Smartphone,
          title: 'Application mobile',
          description:
            'Gérez votre contenu où que vous soyez avec notre app mobile.',
        },
        {
          icon: Globe,
          title: 'Support multilingue',
          description: 'Interface disponible en français et anglais.',
        },
        {
          icon: Shield,
          title: 'Sécurité avancée',
          description:
            'Vos données sont protégées avec un chiffrement de niveau entreprise.',
        },
        {
          icon: HeadphonesIcon,
          title: 'Support client 7j/7',
          description: 'Notre équipe est là pour vous aider à réussir.',
        },
      ],
    },
    integrations: {
      title: 'Intégrations natives',
      description: 'Connectez Publimatik avec vos outils préférés',
      list: [
        'Facebook Business',
        'Instagram Professional',
        'LinkedIn Pages',
        'Twitter Business',
        'Google Analytics',
        'Canva',
        'Unsplash',
        'Zapier',
        'Mailchimp',
        'HubSpot',
      ],
    },
    cta: {
      title: 'Prêt à tester toutes ces fonctionnalités ?',
      description:
        'Commencez votre essai gratuit de 14 jours, aucune carte bancaire requise.',
      button: "Démarrer l'essai gratuit",
    },
  },
  en: {
    hero: {
      title: 'Powerful features',
      subtitle: 'for ambitious entrepreneurs',
      description:
        'Discover all the tools you need to transform your digital marketing and grow your business.',
    },
    features: {
      main: [
        {
          icon: Calendar,
          title: 'Smart publishing calendar',
          description:
            'Plan your content weeks ahead with our intuitive visual calendar.',
          benefits: [
            'Monthly and weekly views',
            'Drag and drop to reorganize',
            'Automatic reminders',
            'Sync with your calendars',
          ],
        },
        {
          icon: Lightbulb,
          title: 'AI idea generator',
          description:
            'Our artificial intelligence generates personalized content ideas for your industry.',
          benefits: [
            'Ideas tailored to your niche',
            'Current trends',
            'Hashtag suggestions',
            'Ready-made post templates',
          ],
        },
        {
          icon: BarChart3,
          title: 'Analytics and performance',
          description:
            'Track the impact of your posts with clear and actionable metrics.',
          benefits: [
            'Engagement per platform',
            'Best posting times',
            'Follower growth',
            'Content ROI',
          ],
        },
        {
          icon: Zap,
          title: 'Multi-platform publishing',
          description:
            'Publish simultaneously on all your social platforms with one click.',
          benefits: [
            'Facebook, Instagram, LinkedIn, Twitter',
            'Automatic format adaptation',
            'Immediate or scheduled posting',
            'Image and video management',
          ],
        },
      ],
      additional: [
        {
          icon: Users,
          title: 'Team collaboration',
          description: 'Work as a team with custom roles and permissions.',
        },
        {
          icon: Clock,
          title: 'Smart automation',
          description: 'Set up rules to automate your repetitive tasks.',
        },
        {
          icon: Smartphone,
          title: 'Mobile app',
          description: 'Manage your content anywhere with our mobile app.',
        },
        {
          icon: Globe,
          title: 'Multilingual support',
          description: 'Interface available in French and English.',
        },
        {
          icon: Shield,
          title: 'Advanced security',
          description:
            'Your data is protected with enterprise-level encryption.',
        },
        {
          icon: HeadphonesIcon,
          title: '24/7 customer support',
          description: 'Our team is here to help you succeed.',
        },
      ],
    },
    integrations: {
      title: 'Native integrations',
      description: 'Connect Publimatik with your favorite tools',
      list: [
        'Facebook Business',
        'Instagram Professional',
        'LinkedIn Pages',
        'Twitter Business',
        'Google Analytics',
        'Canva',
        'Unsplash',
        'Zapier',
        'Mailchimp',
        'HubSpot',
      ],
    },
    cta: {
      title: 'Ready to test all these features?',
      description: 'Start your 14-day free trial, no credit card required.',
      button: 'Start free trial',
    },
  },
}

export default function FeaturesPage({ params }: FeaturesPageProps) {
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

      {/* Main Features */}
      <section className='py-20 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='space-y-20'>
            {t.features.main.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div
                  key={index}
                  className={`grid lg:grid-cols-2 gap-12 items-center ${
                    index % 2 === 1 ? 'lg:flex-row-reverse' : ''
                  }`}
                >
                  <div className={index % 2 === 1 ? 'lg:order-2' : ''}>
                    <div className='w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6'>
                      <Icon className='h-8 w-8 text-blue-600' />
                    </div>
                    <h2 className='text-3xl font-bold text-gray-900 mb-4'>
                      {feature.title}
                    </h2>
                    <p className='text-lg text-gray-600 mb-6'>
                      {feature.description}
                    </p>
                    <ul className='space-y-3'>
                      {feature.benefits.map((benefit, benefitIndex) => (
                        <li
                          key={benefitIndex}
                          className='flex items-center space-x-3'
                        >
                          <CheckCircle className='h-5 w-5 text-green-500 flex-shrink-0' />
                          <span className='text-gray-700'>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={index % 2 === 1 ? 'lg:order-1' : ''}>
                    <Card className='p-8 bg-gradient-to-br from-gray-50 to-gray-100'>
                      <div className='aspect-video bg-white rounded-lg shadow-inner flex items-center justify-center'>
                        <Icon className='h-24 w-24 text-gray-300' />
                      </div>
                    </Card>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Additional Features */}
      <section className='py-20 bg-gray-50'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-8'>
            {t.features.additional.map((feature, index) => {
              const Icon = feature.icon
              return (
                <Card
                  key={index}
                  className='p-6 bg-white hover:shadow-lg transition-shadow'
                >
                  <div className='w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4'>
                    <Icon className='h-6 w-6 text-purple-600' />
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

      {/* Integrations */}
      <section className='py-20 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='text-center mb-16'>
            <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-4'>
              {t.integrations.title}
            </h2>
            <p className='text-xl text-gray-600'>
              {t.integrations.description}
            </p>
          </div>
          <div className='grid grid-cols-2 md:grid-cols-5 gap-6'>
            {t.integrations.list.map((integration, index) => (
              <Card
                key={index}
                className='p-4 text-center hover:shadow-md transition-shadow'
              >
                <div className='h-12 w-12 bg-gray-100 rounded-lg mx-auto mb-2'></div>
                <p className='text-sm font-medium text-gray-900'>
                  {integration}
                </p>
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
