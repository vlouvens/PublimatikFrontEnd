import { MarketingLayout } from '@/components/marketing/layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowLeft, Calendar, Clock, User, Tag, Share2 } from 'lucide-react'

interface BlogPostPageProps {
  params: { locale: 'fr' | 'en'; id: string }
}

// Mock article data - en production, cela viendrait d'une API ou CMS
function getArticleById(locale: string, id: string) {
  const articles: Record<string, Record<string, any>> = {
    fr: {
      '1': {
        id: 1,
        title: '10 stratégies de contenu qui convertissent en 2024',
        excerpt:
          'Découvrez les techniques les plus efficaces pour créer du contenu qui engage votre audience et génère des conversions.',
        content: `
<p>Le marketing de contenu évolue constamment. En 2024, les stratégies qui fonctionnent sont celles qui mettent l'humain au centre de la communication digitale.</p>

<h2>1. La personnalisation à grande échelle</h2>
<p>Grâce aux outils d'IA comme Publimatik, vous pouvez créer du contenu personnalisé pour différents segments de votre audience sans y passer des heures.</p>

<h2>2. Le storytelling authentique</h2>
<p>Les consommateurs recherchent de l'authenticité. Partagez vos échecs, vos apprentissages, votre parcours d'entrepreneur. C'est ce qui crée une vraie connexion.</p>

<h2>3. L'interactivité avant tout</h2>
<p>Les sondages, quiz, et contenus interactifs génèrent 2x plus d'engagement que les posts statiques. Utilisez-les pour connaître votre audience.</p>

<h2>4. La vidéo courte, reine du engagement</h2>
<p>Les Reels, Shorts, et TikToks dominent les algorithmes. Intégrez-les dans votre stratégie même si vous êtes une entreprise B2B.</p>

<h2>5. Le contenu généré par les utilisateurs</h2>
<p>Encouragez vos clients à partager leur expérience. C'est la preuve sociale la plus puissante qui existe.</p>

<p>Chez Publimatik, nous aidons plus de 1000 entrepreneurs à mettre en place ces stratégies efficacement. Notre IA analyse votre secteur pour vous proposer des idées de contenu qui convertissent vraiment.</p>
        `,
        category: 'Stratégie marketing',
        author: 'Marie Dubois',
        date: '2024-01-15',
        readTime: 8,
        tags: ['stratégie', 'contenu', 'conversion', '2024'],
      },
    },
    en: {
      '1': {
        id: 1,
        title: '10 content strategies that convert in 2024',
        excerpt:
          'Discover the most effective techniques to create content that engages your audience and generates conversions.',
        content: `
<p>Content marketing is constantly evolving. In 2024, the strategies that work are those that put humans at the center of digital communication.</p>

<h2>1. Personalization at scale</h2>
<p>Thanks to AI tools like Publimatik, you can create personalized content for different segments of your audience without spending hours on it.</p>

<h2>2. Authentic storytelling</h2>
<p>Consumers are looking for authenticity. Share your failures, your learnings, your entrepreneurial journey. This is what creates a real connection.</p>

<h2>3. Interactivity first</h2>
<p>Polls, quizzes, and interactive content generate 2x more engagement than static posts. Use them to get to know your audience.</p>

<h2>4. Short video, queen of engagement</h2>
<p>Reels, Shorts, and TikToks dominate algorithms. Integrate them into your strategy even if you're a B2B company.</p>

<h2>5. User-generated content</h2>
<p>Encourage your customers to share their experience. It's the most powerful social proof that exists.</p>

<p>At Publimatik, we help over 1000 entrepreneurs implement these strategies effectively. Our AI analyzes your industry to suggest content ideas that really convert.</p>
        `,
        category: 'Marketing strategy',
        author: 'Marie Dubois',
        date: '2024-01-15',
        readTime: 8,
        tags: ['strategy', 'content', 'conversion', '2024'],
      },
    },
  }

  return articles[locale]?.[id] || null
}

function formatDate(dateString: string, locale: string) {
  const date = new Date(dateString)
  return date.toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const content = {
  fr: {
    backToBlog: 'Retour au blog',
    share: 'Partager',
    relatedArticles: 'Articles similaires',
    newsletter: {
      title: 'Vous aimez nos articles ?',
      description: 'Recevez nos meilleurs conseils marketing chaque semaine.',
      placeholder: 'Votre email',
      button: "S'abonner",
    },
    notFound: {
      title: 'Article non trouvé',
      description:
        "L'article que vous recherchez n'existe pas ou a été supprimé.",
      button: 'Retour au blog',
    },
  },
  en: {
    backToBlog: 'Back to blog',
    share: 'Share',
    relatedArticles: 'Related articles',
    newsletter: {
      title: 'Like our articles?',
      description: 'Get our best marketing tips every week.',
      placeholder: 'Your email',
      button: 'Subscribe',
    },
    notFound: {
      title: 'Article not found',
      description:
        'The article you are looking for does not exist or has been deleted.',
      button: 'Back to blog',
    },
  },
}

export default function BlogPostPage({ params }: BlogPostPageProps) {
  const locale = params?.locale || 'fr'
  const t = content[locale]

  const article = getArticleById(locale, params.id)

  if (!article) {
    return (
      <MarketingLayout locale={locale}>
        <section className='py-20 bg-white'>
          <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
            <div className='max-w-2xl mx-auto text-center'>
              <h1 className='text-3xl font-bold text-gray-900 mb-4'>
                {t.notFound.title}
              </h1>
              <p className='text-gray-600 mb-8'>{t.notFound.description}</p>
              <Link
                href={`/${locale}/blog`}
                className='inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 h-10 rounded-md px-4 py-2 text-sm font-medium shadow transition-colors'
              >
                <ArrowLeft className='mr-2 h-4 w-4' />
                {t.notFound.button}
              </Link>
            </div>
          </div>
        </section>
      </MarketingLayout>
    )
  }

  return (
    <MarketingLayout locale={locale}>
      {/* Article Header */}
      <section className='py-12 bg-gray-50'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='max-w-4xl mx-auto'>
            <Link
              href={`/${locale}/blog`}
              className='inline-flex items-center text-blue-600 hover:text-blue-700 mb-8'
            >
              <ArrowLeft className='mr-2 h-4 w-4' />
              {t.backToBlog}
            </Link>

            <div className='mb-6'>
              <span className='px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full'>
                {article.category}
              </span>
            </div>

            <h1 className='text-3xl md:text-4xl font-bold text-gray-900 mb-6'>
              {article.title}
            </h1>

            <div className='flex flex-wrap items-center gap-6 text-gray-600 mb-8'>
              <div className='flex items-center'>
                <User className='h-4 w-4 mr-2' />
                <span>{article.author}</span>
              </div>
              <div className='flex items-center'>
                <Calendar className='h-4 w-4 mr-2' />
                <span>{formatDate(article.date, locale)}</span>
              </div>
              <div className='flex items-center'>
                <Clock className='h-4 w-4 mr-2' />
                <span>{article.readTime} min de lecture</span>
              </div>
              <button className='flex items-center text-blue-600 hover:text-blue-700'>
                <Share2 className='h-4 w-4 mr-2' />
                <span>{t.share}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Article Content */}
      <section className='py-12 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='max-w-4xl mx-auto'>
            <div className='grid lg:grid-cols-4 gap-12'>
              {/* Main Content */}
              <div className='lg:col-span-3'>
                {/* Featured Image */}
                <div className='aspect-video bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center mb-8'>
                  <div className='text-center'>
                    <Calendar className='h-20 w-20 text-blue-600 mx-auto mb-4' />
                    <p className='text-gray-600 font-medium'>
                      Image de l'article
                    </p>
                  </div>
                </div>

                {/* Article Content */}
                <div
                  className='prose prose-lg max-w-none'
                  dangerouslySetInnerHTML={{ __html: article.content }}
                />

                {/* Tags */}
                <div className='mt-12 pt-8 border-t'>
                  <div className='flex items-center flex-wrap gap-2'>
                    <Tag className='h-4 w-4 text-gray-400' />
                    {article.tags.map((tag: string, index: number) => (
                      <span
                        key={index}
                        className='px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full'
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className='lg:col-span-1'>
                {/* Newsletter */}
                <Card className='p-6 sticky top-8'>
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
        </div>
      </section>

      {/* CTA Section */}
      <section className='py-16 bg-gradient-to-r from-blue-600 to-purple-600'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8 text-center'>
          <h2 className='text-2xl md:text-3xl font-bold text-white mb-4'>
            {locale === 'fr'
              ? 'Prêt à appliquer ces stratégies ?'
              : 'Ready to apply these strategies?'}
          </h2>
          <p className='text-blue-100 mb-8 max-w-2xl mx-auto'>
            {locale === 'fr'
              ? 'Publimatik vous aide à mettre en place toutes ces techniques facilement.'
              : 'Publimatik helps you implement all these techniques easily.'}
          </p>
          <Link
            href='/register'
            className='inline-flex items-center justify-center bg-secondary text-secondary-foreground hover:bg-secondary/80 h-11 rounded-md px-8 py-3 text-lg font-medium shadow-sm transition-colors'
          >
            {locale === 'fr' ? 'Commencer gratuitement' : 'Get started free'}
          </Link>
        </div>
      </section>
    </MarketingLayout>
  )
}
