import { MarketingLayout } from '@/components/marketing/layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Users, Target, Award, Heart } from 'lucide-react'

interface AboutPageProps {
  params: { locale: 'fr' | 'en' }
}

const content = {
  fr: {
    hero: {
      title: 'À propos de Publimatik',
      subtitle: 'Notre mission est simple',
      description:
        'Nous aidons les petites entreprises à réussir leur transformation digitale en rendant le marketing accessible, efficace et abordable.',
    },
    mission: {
      title: 'Notre mission',
      description:
        'Démocratiser le marketing digital pour que chaque entrepreneur puisse faire grandir son entreprise, peu importe sa taille ou son budget.',
      values: [
        {
          icon: Users,
          title: 'Simplicité',
          description:
            'Des outils intuitifs que tout le monde peut utiliser, sans formation complexe.',
        },
        {
          icon: Target,
          title: 'Efficacité',
          description:
            'Des résultats concrets qui font vraiment la différence pour votre business.',
        },
        {
          icon: Award,
          title: 'Excellence',
          description:
            'La qualité dans chaque fonctionnalité, chaque interaction, chaque détail.',
        },
        {
          icon: Heart,
          title: 'Passion',
          description:
            'Nous croyons vraiment au succès des entrepreneurs et petites entreprises.',
        },
      ],
    },
    story: {
      title: 'Notre histoire',
      content: [
        "Publimatik est né d'un constat simple : les petites entreprises n'ont pas les mêmes ressources que les grandes corporations pour leur marketing digital, mais elles ont le même besoin de visibilité.",
        'En 2023, notre équipe de passionnés a décidé de créer la solution que nous aurions aimé avoir quand nous étions nous-mêmes entrepreneurs : simple, puissante et abordable.',
        "Aujourd'hui, nous sommes fiers d'accompagner plus de 1000 entrepreneurs dans leur réussite digitale, et ce n'est que le début !",
      ],
    },
    team: {
      title: "L'équipe",
      description: 'Une équipe passionnée au service de votre réussite',
      members: [
        {
          name: 'Marie Dupont',
          role: 'CEO & Co-fondatrice',
          bio: 'Ex-directrice marketing chez une startup SaaS, Marie a cofondé Publimatik pour aider les entrepreneurs comme elle.',
          image: '/team/marie.jpg',
        },
        {
          name: 'Thomas Martin',
          role: 'CTO & Co-fondateur',
          bio: "Développeur full-stack passionné d'IA, Thomas dirige l'équipe technique de Publimatik.",
          image: '/team/thomas.jpg',
        },
        {
          name: 'Sophie Laurent',
          role: 'Head of Product',
          bio: "Designer UX/UI experte, Sophie s'assure que Publimatik reste simple et intuitif.",
          image: '/team/sophie.jpg',
        },
        {
          name: 'Pierre Dubois',
          role: 'Head of Growth',
          bio: 'Spécialiste marketing digital, Pierre aide nos utilisateurs à maximiser leurs résultats.',
          image: '/team/pierre.jpg',
        },
      ],
    },
    stats: {
      title: 'Publimatik en chiffres',
      items: [
        { number: '1000+', label: 'Entrepreneurs accompagnés' },
        { number: '50k+', label: 'Publications créées' },
        { number: '98%', label: 'Taux de satisfaction' },
        { number: '5h', label: 'Économisées par semaine' },
      ],
    },
    cta: {
      title: "Rejoignez l'aventure",
      description:
        'Découvrez pourquoi plus de 1000 entrepreneurs font confiance à Publimatik.',
      button: 'Commencer gratuitement',
    },
  },
  en: {
    hero: {
      title: 'About Publimatik',
      subtitle: 'Our mission is simple',
      description:
        'We help small businesses succeed in their digital transformation by making marketing accessible, effective and affordable.',
    },
    mission: {
      title: 'Our mission',
      description:
        'Democratize digital marketing so that every entrepreneur can grow their business, regardless of their size or budget.',
      values: [
        {
          icon: Users,
          title: 'Simplicity',
          description:
            'Intuitive tools that anyone can use, without complex training.',
        },
        {
          icon: Target,
          title: 'Efficiency',
          description:
            'Concrete results that really make a difference for your business.',
        },
        {
          icon: Award,
          title: 'Excellence',
          description:
            'Quality in every feature, every interaction, every detail.',
        },
        {
          icon: Heart,
          title: 'Passion',
          description:
            'We truly believe in the success of entrepreneurs and small businesses.',
        },
      ],
    },
    story: {
      title: 'Our story',
      content: [
        "Publimatik was born from a simple observation: small businesses don't have the same resources as large corporations for their digital marketing, but they have the same need for visibility.",
        'In 2023, our team of enthusiasts decided to create the solution we would have liked to have when we were entrepreneurs ourselves: simple, powerful and affordable.',
        'Today, we are proud to support more than 1000 entrepreneurs in their digital success, and this is just the beginning!',
      ],
    },
    team: {
      title: 'The team',
      description: 'A passionate team dedicated to your success',
      members: [
        {
          name: 'Marie Dupont',
          role: 'CEO & Co-founder',
          bio: 'Former marketing director at a SaaS startup, Marie co-founded Publimatik to help entrepreneurs like her.',
          image: '/team/marie.jpg',
        },
        {
          name: 'Thomas Martin',
          role: 'CTO & Co-founder',
          bio: 'Full-stack developer passionate about AI, Thomas leads the technical team at Publimatik.',
          image: '/team/thomas.jpg',
        },
        {
          name: 'Sophie Laurent',
          role: 'Head of Product',
          bio: 'Expert UX/UI designer, Sophie ensures that Publimatik remains simple and intuitive.',
          image: '/team/sophie.jpg',
        },
        {
          name: 'Pierre Dubois',
          role: 'Head of Growth',
          bio: 'Digital marketing specialist, Pierre helps our users maximize their results.',
          image: '/team/pierre.jpg',
        },
      ],
    },
    stats: {
      title: 'Publimatik in numbers',
      items: [
        { number: '1000+', label: 'Entrepreneurs supported' },
        { number: '50k+', label: 'Posts created' },
        { number: '98%', label: 'Satisfaction rate' },
        { number: '5h', label: 'Saved per week' },
      ],
    },
    cta: {
      title: 'Join the adventure',
      description:
        'Discover why more than 1000 entrepreneurs trust Publimatik.',
      button: 'Get started free',
    },
  },
}

export default function AboutPage({ params }: AboutPageProps) {
  const locale = params?.locale || 'fr'
  const t = content[locale]

  return (
    <MarketingLayout locale={locale}>
      {/* Hero Section */}
      <section className='py-20 bg-gradient-to-br from-blue-50 via-white to-purple-50'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='text-center max-w-3xl mx-auto'>
            <h1 className='text-4xl md:text-5xl font-bold text-gray-900 mb-6'>
              {t.hero.title}
            </h1>
            <p className='text-2xl text-blue-600 font-semibold mb-6'>
              {t.hero.subtitle}
            </p>
            <p className='text-xl text-gray-600'>{t.hero.description}</p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className='py-20 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='max-w-3xl mx-auto text-center mb-16'>
            <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-6'>
              {t.mission.title}
            </h2>
            <p className='text-xl text-gray-600'>{t.mission.description}</p>
          </div>

          <div className='grid md:grid-cols-2 lg:grid-cols-4 gap-8'>
            {t.mission.values.map((value, index) => {
              const Icon = value.icon
              return (
                <Card
                  key={index}
                  className='p-6 text-center hover:shadow-lg transition-shadow'
                >
                  <div className='w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4'>
                    <Icon className='h-8 w-8 text-blue-600' />
                  </div>
                  <h3 className='text-xl font-semibold text-gray-900 mb-2'>
                    {value.title}
                  </h3>
                  <p className='text-gray-600'>{value.description}</p>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className='py-20 bg-gray-50'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='grid lg:grid-cols-2 gap-12 items-center'>
            <div>
              <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-8'>
                {t.story.title}
              </h2>
              <div className='space-y-6'>
                {t.story.content.map((paragraph, index) => (
                  <p
                    key={index}
                    className='text-lg text-gray-600 leading-relaxed'
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
            <div className='relative'>
              <Card className='p-8 bg-gradient-to-br from-blue-100 to-purple-100'>
                <div className='aspect-square bg-white rounded-lg shadow-inner flex items-center justify-center'>
                  <div className='text-center'>
                    <div className='w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4'>
                      <span className='text-3xl font-bold text-white'>P</span>
                    </div>
                    <p className='text-gray-600 font-medium'>Publimatik 2023</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className='py-20 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='text-center mb-16'>
            <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-4'>
              {t.stats.title}
            </h2>
          </div>
          <div className='grid md:grid-cols-4 gap-8'>
            {t.stats.items.map((stat, index) => (
              <div key={index} className='text-center'>
                <div className='text-4xl md:text-5xl font-bold text-blue-600 mb-2'>
                  {stat.number}
                </div>
                <p className='text-gray-600 font-medium'>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className='py-20 bg-gray-50'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='text-center mb-16'>
            <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-4'>
              {t.team.title}
            </h2>
            <p className='text-xl text-gray-600'>{t.team.description}</p>
          </div>
          <div className='grid md:grid-cols-2 lg:grid-cols-4 gap-8'>
            {t.team.members.map((member, index) => (
              <Card
                key={index}
                className='p-6 text-center hover:shadow-lg transition-shadow'
              >
                <div className='w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mx-auto mb-4 flex items-center justify-center'>
                  <span className='text-xl font-bold text-blue-600'>
                    {member.name
                      .split(' ')
                      .map(n => n[0])
                      .join('')}
                  </span>
                </div>
                <h3 className='text-xl font-semibold text-gray-900 mb-1'>
                  {member.name}
                </h3>
                <p className='text-blue-600 font-medium mb-3'>{member.role}</p>
                <p className='text-sm text-gray-600'>{member.bio}</p>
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
