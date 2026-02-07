import { MarketingLayout } from '@/components/marketing/layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import Image from 'next/image'
import { Calendar, Clock, ArrowRight, Tag, User } from 'lucide-react'

interface BlogPageProps {
  params: { locale: 'fr' | 'en' }
}

const content = {
  fr: {
    hero: {
      title: 'Blog Publimatik',
      subtitle: 'Conseils, astuces et actualités marketing',
      description:
        'Découvrez nos derniers articles pour optimiser votre stratégie de contenu et faire grandir votre entreprise.',
    },
    featured: {
      title: 'Article à la une',
      readMore: "Lire l'article",
    },
    latest: {
      title: 'Derniers articles',
      readMore: 'Lire la suite',
    },
    categories: {
      title: 'Catégories',
      all: 'Tous les articles',
      items: [
        'Stratégie marketing',
        'Réseaux sociaux',
        'Conseils entrepreneurs',
        'Outils & Tech',
        'Études de cas',
      ],
    },
    newsletter: {
      title: 'Restez informé',
      description:
        'Recevez nos meilleurs conseils marketing directement dans votre boîte mail.',
      placeholder: 'Votre email',
      button: "S'abonner",
    },
    articles: [
      {
        id: 1,
        title: '10 stratégies de contenu qui convertissent en 2024',
        excerpt:
          'Découvrez les techniques les plus efficaces pour créer du contenu qui engage votre audience et génère des conversions.',
        content:
          "Le marketing de contenu évolue constamment. En 2024, les stratégies qui fonctionnent sont celles qui mettent l'humain au centre...",
        category: 'Stratégie marketing',
        author: 'Marie Dubois',
        date: '2024-01-15',
        readTime: 8,
        featured: true,
        tags: ['stratégie', 'contenu', 'conversion', '2024'],
      },
      {
        id: 2,
        title:
          "Comment automatiser vos publications sans perdre l'authenticité",
        excerpt:
          "L'automatisation peut faire gagner du temps, mais comment garder une voix authentique ? Nos conseils pratiques.",
        content:
          "L'automatisation des réseaux sociaux est un sujet délicat. Beaucoup d'entrepreneurs craignent de perdre...",
        category: 'Réseaux sociaux',
        author: 'Thomas Martin',
        date: '2024-01-12',
        readTime: 6,
        featured: false,
        tags: ['automatisation', 'authenticité', 'réseaux sociaux'],
      },
      {
        id: 3,
        title:
          'Les erreurs marketing des petites entreprises et comment les éviter',
        excerpt:
          'Évitez les pièges courants du marketing digital grâce à notre guide complet des erreurs à ne pas commettre.',
        content:
          'Après avoir accompagné des centaines de petites entreprises, nous avons identifié les erreurs les plus fréquentes...',
        category: 'Conseils entrepreneurs',
        author: 'Sophie Laurent',
        date: '2024-01-10',
        readTime: 12,
        featured: false,
        tags: ['erreurs', 'conseils', 'petites entreprises'],
      },
      {
        id: 4,
        title:
          'IA et marketing : comment Publimatik révolutionne la création de contenu',
        excerpt:
          'Plongez dans les coulisses de notre technologie IA et découvrez comment elle peut transformer votre marketing.',
        content:
          "L'intelligence artificielle transforme le marketing. Chez Publimatik, nous utilisons l'IA pour...",
        category: 'Outils & Tech',
        author: 'Pierre Dubois',
        date: '2024-01-08',
        readTime: 10,
        featured: false,
        tags: ['IA', 'technologie', 'innovation'],
      },
    ],
  },
  en: {
    hero: {
      title: 'Publimatik Blog',
      subtitle: 'Marketing tips, tricks and news',
      description:
        'Discover our latest articles to optimize your content strategy and grow your business.',
    },
    featured: {
      title: 'Featured article',
      readMore: 'Read article',
    },
    latest: {
      title: 'Latest articles',
      readMore: 'Read more',
    },
    categories: {
      title: 'Categories',
      all: 'All articles',
      items: [
        'Marketing strategy',
        'Social media',
        'Entrepreneur tips',
        'Tools & Tech',
        'Case studies',
      ],
    },
    newsletter: {
      title: 'Stay informed',
      description:
        'Get our best marketing tips delivered straight to your inbox.',
      placeholder: 'Your email',
      button: 'Subscribe',
    },
    articles: [
      {
        id: 1,
        title: '10 content strategies that convert in 2024',
        excerpt:
          'Discover the most effective techniques to create content that engages your audience and generates conversions.',
        content:
          'Content marketing is constantly evolving. In 2024, the strategies that work are those that put humans at the center...',
        category: 'Marketing strategy',
        author: 'Marie Dubois',
        date: '2024-01-15',
        readTime: 8,
        featured: true,
        tags: ['strategy', 'content', 'conversion', '2024'],
      },
      {
        id: 2,
        title: 'How to automate your posts without losing authenticity',
        excerpt:
          'Automation can save time, but how do you maintain an authentic voice? Our practical tips.',
        content:
          'Social media automation is a delicate subject. Many entrepreneurs fear losing...',
        category: 'Social media',
        author: 'Thomas Martin',
        date: '2024-01-12',
        readTime: 6,
        featured: false,
        tags: ['automation', 'authenticity', 'social media'],
      },
      {
        id: 3,
        title: 'Small business marketing mistakes and how to avoid them',
        excerpt:
          'Avoid common digital marketing pitfalls with our comprehensive guide to mistakes not to make.',
        content:
          'After supporting hundreds of small businesses, we have identified the most frequent mistakes...',
        category: 'Entrepreneur tips',
        author: 'Sophie Laurent',
        date: '2024-01-10',
        readTime: 12,
        featured: false,
        tags: ['mistakes', 'tips', 'small business'],
      },
      {
        id: 4,
        title:
          'AI and marketing: how Publimatik revolutionizes content creation',
        excerpt:
          'Dive behind the scenes of our AI technology and discover how it can transform your marketing.',
        content:
          'Artificial intelligence is transforming marketing. At Publimatik, we use AI to...',
        category: 'Tools & Tech',
        author: 'Pierre Dubois',
        date: '2024-01-08',
        readTime: 10,
        featured: false,
        tags: ['AI', 'technology', 'innovation'],
      },
    ],
  },
}

function formatDate(dateString: string, locale: string) {
  const date = new Date(dateString)
  return date.toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function BlogPage({ params }: BlogPageProps) {
  const locale = params?.locale || 'fr'
  const t = content[locale]

  const featuredArticle = t.articles.find(article => article.featured)
  const regularArticles = t.articles.filter(article => !article.featured)

  return (
    <MarketingLayout locale={locale}>
      {/* Hero Section */}
      <section className='py-20 bg-gradient-to-br from-blue-50 via-white to-purple-50'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='text-center max-w-3xl mx-auto'>
            <h1 className='text-4xl md:text-5xl font-bold text-gray-900 mb-6'>
              {t.hero.title}
            </h1>
            <p className='text-xl text-gray-600 mb-8'>{t.hero.description}</p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className='py-20 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='grid lg:grid-cols-4 gap-12'>
            {/* Main Content */}
            <div className='lg:col-span-3'>
              {/* Featured Article */}
              {featuredArticle && (
                <div className='mb-16'>
                  <h2 className='text-2xl font-bold text-gray-900 mb-8'>
                    {t.featured.title}
                  </h2>
                  <Card className='overflow-hidden hover:shadow-xl transition-shadow'>
                    <div className='aspect-video bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center'>
                      <div className='text-center'>
                        <Calendar className='h-16 w-16 text-blue-600 mx-auto mb-4' />
                        <p className='text-gray-600 font-medium'>
                          Image de l'article
                        </p>
                      </div>
                    </div>
                    <div className='p-8'>
                      <div className='flex items-center space-x-4 mb-4'>
                        <span className='px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full'>
                          {featuredArticle.category}
                        </span>
                        <div className='flex items-center text-gray-500 text-sm'>
                          <Calendar className='h-4 w-4 mr-1' />
                          {formatDate(featuredArticle.date, locale)}
                        </div>
                        <div className='flex items-center text-gray-500 text-sm'>
                          <Clock className='h-4 w-4 mr-1' />
                          {featuredArticle.readTime} min
                        </div>
                      </div>
                      <h3 className='text-2xl font-bold text-gray-900 mb-4'>
                        {featuredArticle.title}
                      </h3>
                      <p className='text-gray-600 mb-6'>
                        {featuredArticle.excerpt}
                      </p>
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center space-x-2'>
                          <User className='h-4 w-4 text-gray-400' />
                          <span className='text-sm text-gray-600'>
                            {featuredArticle.author}
                          </span>
                        </div>
                        <Link
                          href={`/${locale}/blog/${featuredArticle.id}`}
                          className='inline-flex items-center justify-center gap-2 h-10 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground'
                        >
                          {t.featured.readMore}
                          <ArrowRight className='ml-2 h-4 w-4' />
                        </Link>
                      </div>
                    </div>
                  </Card>
                </div>
              )}

              {/* Latest Articles */}
              <div>
                <h2 className='text-2xl font-bold text-gray-900 mb-8'>
                  {t.latest.title}
                </h2>
                <div className='grid md:grid-cols-2 gap-8'>
                  {regularArticles.map(article => (
                    <Card
                      key={article.id}
                      className='overflow-hidden hover:shadow-lg transition-shadow'
                    >
                      <div className='aspect-video bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center'>
                        <Calendar className='h-12 w-12 text-gray-400' />
                      </div>
                      <div className='p-6'>
                        <div className='flex items-center space-x-4 mb-3'>
                          <span className='px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full'>
                            {article.category}
                          </span>
                          <div className='flex items-center text-gray-500 text-sm'>
                            <Clock className='h-3 w-3 mr-1' />
                            {article.readTime} min
                          </div>
                        </div>
                        <h3 className='text-lg font-semibold text-gray-900 mb-2 line-clamp-2'>
                          {article.title}
                        </h3>
                        <p className='text-gray-600 text-sm mb-4 line-clamp-3'>
                          {article.excerpt}
                        </p>
                        <div className='flex items-center justify-between'>
                          <div className='flex items-center space-x-2'>
                            <span className='text-xs text-gray-500'>
                              {article.author}
                            </span>
                            <span className='text-xs text-gray-400'>•</span>
                            <span className='text-xs text-gray-500'>
                              {formatDate(article.date, locale)}
                            </span>
                          </div>
                          <Link
                            href={`/${locale}/blog/${article.id}`}
                            className='text-blue-600 hover:text-blue-700 text-sm font-medium'
                          >
                            {t.latest.readMore}
                          </Link>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className='lg:col-span-1'>
              {/* Categories */}
              <Card className='p-6 mb-8'>
                <h3 className='text-lg font-semibold text-gray-900 mb-4'>
                  {t.categories.title}
                </h3>
                <div className='space-y-2'>
                  <Link
                    href={`/${locale}/blog`}
                    className='block text-blue-600 hover:text-blue-700 font-medium'
                  >
                    {t.categories.all}
                  </Link>
                  {t.categories.items.map((category, index) => (
                    <Link
                      key={index}
                      href={`/${locale}/blog?category=${encodeURIComponent(category)}`}
                      className='block text-gray-600 hover:text-gray-900 transition-colors'
                    >
                      {category}
                    </Link>
                  ))}
                </div>
              </Card>

              {/* Newsletter */}
              <Card className='p-6'>
                <h3 className='text-lg font-semibold text-gray-900 mb-2'>
                  {t.newsletter.title}
                </h3>
                <p className='text-gray-600 text-sm mb-4'>
                  {t.newsletter.description}
                </p>
                <form className='space-y-3'>
                  <input
                    type='email'
                    placeholder={t.newsletter.placeholder}
                    className='w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  />
                  <Button type='submit' className='w-full' size='sm'>
                    {t.newsletter.button}
                  </Button>
                </form>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
