'use client'

import { useState } from 'react'
import { MarketingLayout } from '@/components/marketing/layout'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'

interface FAQPageProps {
  params: { locale: 'fr' | 'en' }
}

const content = {
  fr: {
    hero: {
      title: 'Questions fréquentes',
      subtitle: 'Trouvez rapidement les réponses à vos questions',
      description:
        'Consultez notre base de connaissances pour résoudre vos questions les plus courantes.',
    },
    search: {
      placeholder: 'Rechercher dans la FAQ...',
    },
    categories: [
      {
        title: 'Démarrage',
        questions: [
          {
            question: 'Comment créer mon premier post ?',
            answer:
              'Connectez-vous à votre tableau de bord, cliquez sur "Nouveau post", rédigez votre contenu, choisissez vos plateformes et programmez votre publication. Notre assistant IA peut vous aider à générer des idées si vous manquez d\'inspiration.',
          },
          {
            question: 'Comment connecter mes comptes sociaux ?',
            answer:
              'Allez dans Paramètres > Intégrations, puis cliquez sur "Connecter" à côté de chaque plateforme. Vous serez redirigé vers la page d\'autorisation de la plateforme pour autoriser Publimatik à publier en votre nom.',
          },
          {
            question: 'Quelles plateformes sont supportées ?',
            answer:
              'Nous supportons Facebook, Instagram, LinkedIn, Twitter, et nous ajoutons régulièrement de nouvelles plateformes selon les demandes de nos utilisateurs.',
          },
        ],
      },
      {
        title: 'Fonctionnalités',
        questions: [
          {
            question: "Comment fonctionne l'IA de génération d'idées ?",
            answer:
              "Notre IA analyse votre secteur d'activité, vos publications précédentes et les tendances actuelles pour vous proposer des idées de contenu personnalisées. Plus vous l'utilisez, plus elle devient précise.",
          },
          {
            question: "Puis-je programmer des posts à l'avance ?",
            answer:
              "Oui, vous pouvez programmer vos posts des semaines à l'avance. Utilisez notre calendrier visuel pour organiser votre contenu et maintenir une présence régulière.",
          },
          {
            question: 'Comment voir les performances de mes posts ?',
            answer:
              'Accédez à la section Analytics pour voir les métriques détaillées : engagement, portée, clics, et plus. Vous pouvez filtrer par période et par plateforme.',
          },
        ],
      },
      {
        title: 'Tarification',
        questions: [
          {
            question: 'Le plan gratuit a-t-il des limitations ?',
            answer:
              'Le plan gratuit permet 10 publications par mois sur 1 plateforme, avec accès aux fonctionnalités de base. Pour plus de publications et fonctionnalités avancées, passez au plan Pro.',
          },
          {
            question: 'Puis-je annuler mon abonnement à tout moment ?',
            answer:
              "Oui, vous pouvez annuler votre abonnement à tout moment sans frais. Vous garderez l'accès aux fonctionnalités payantes jusqu'à la fin de votre période de facturation.",
          },
          {
            question: 'Proposez-vous des remises pour les étudiants ?',
            answer:
              'Oui, nous offrons 50% de réduction sur le plan Pro pour les étudiants avec une adresse email universitaire valide.',
          },
        ],
      },
      {
        title: 'Support technique',
        questions: [
          {
            question: 'Mes posts ne se publient pas automatiquement',
            answer:
              'Vérifiez que vos comptes sociaux sont toujours connectés dans Paramètres > Intégrations. Si le problème persiste, contactez notre support avec les détails du post concerné.',
          },
          {
            question: 'Comment sauvegarder mes données ?',
            answer:
              'Vos données sont automatiquement sauvegardées sur nos serveurs sécurisés. Vous pouvez exporter vos posts depuis Paramètres > Données > Exporter.',
          },
          {
            question: "L'application mobile est-elle disponible ?",
            answer:
              'Oui, notre application mobile est disponible sur iOS et Android. Vous pouvez gérer vos publications, voir vos analytics et recevoir des notifications.',
          },
        ],
      },
    ],
  },
  en: {
    hero: {
      title: 'Frequently Asked Questions',
      subtitle: 'Find answers to your questions quickly',
      description:
        'Browse our knowledge base to solve your most common questions.',
    },
    search: {
      placeholder: 'Search in FAQ...',
    },
    categories: [
      {
        title: 'Getting Started',
        questions: [
          {
            question: 'How do I create my first post?',
            answer:
              'Log into your dashboard, click "New post", write your content, choose your platforms and schedule your publication. Our AI assistant can help generate ideas if you need inspiration.',
          },
          {
            question: 'How do I connect my social accounts?',
            answer:
              'Go to Settings > Integrations, then click "Connect" next to each platform. You\'ll be redirected to the platform\'s authorization page to allow Publimatik to post on your behalf.',
          },
          {
            question: 'Which platforms are supported?',
            answer:
              'We support Facebook, Instagram, LinkedIn, Twitter, and we regularly add new platforms based on user requests.',
          },
        ],
      },
      {
        title: 'Features',
        questions: [
          {
            question: 'How does the AI idea generation work?',
            answer:
              'Our AI analyzes your industry, previous posts, and current trends to suggest personalized content ideas. The more you use it, the more accurate it becomes.',
          },
          {
            question: 'Can I schedule posts in advance?',
            answer:
              'Yes, you can schedule posts weeks in advance. Use our visual calendar to organize your content and maintain a regular presence.',
          },
          {
            question: 'How do I see my post performance?',
            answer:
              'Access the Analytics section to see detailed metrics: engagement, reach, clicks, and more. You can filter by period and platform.',
          },
        ],
      },
      {
        title: 'Pricing',
        questions: [
          {
            question: 'Does the free plan have limitations?',
            answer:
              'The free plan allows 10 posts per month on 1 platform, with access to basic features. For more posts and advanced features, upgrade to Pro.',
          },
          {
            question: 'Can I cancel my subscription anytime?',
            answer:
              "Yes, you can cancel your subscription anytime without fees. You'll keep access to paid features until the end of your billing period.",
          },
          {
            question: 'Do you offer student discounts?',
            answer:
              'Yes, we offer 50% discount on the Pro plan for students with a valid university email address.',
          },
        ],
      },
      {
        title: 'Technical Support',
        questions: [
          {
            question: 'My posts are not publishing automatically',
            answer:
              'Check that your social accounts are still connected in Settings > Integrations. If the problem persists, contact our support with the post details.',
          },
          {
            question: 'How do I backup my data?',
            answer:
              'Your data is automatically backed up on our secure servers. You can export your posts from Settings > Data > Export.',
          },
          {
            question: 'Is the mobile app available?',
            answer:
              'Yes, our mobile app is available on iOS and Android. You can manage your posts, view analytics, and receive notifications.',
          },
        ],
      },
    ],
  },
}

export default function FAQPage({ params }: FAQPageProps) {
  const locale = params?.locale || 'fr'
  const t = content[locale]

  const [searchTerm, setSearchTerm] = useState('')
  const [openQuestions, setOpenQuestions] = useState<string[]>([])

  const toggleQuestion = (questionId: string) => {
    setOpenQuestions(prev =>
      prev.includes(questionId)
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    )
  }

  const filteredCategories = t.categories
    .map(category => ({
      ...category,
      questions: category.questions.filter(
        q =>
          q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
          q.answer.toLowerCase().includes(searchTerm.toLowerCase())
      ),
    }))
    .filter(category => category.questions.length > 0)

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

            {/* Search */}
            <div className='relative max-w-md mx-auto'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5' />
              <Input
                type='text'
                placeholder={t.search.placeholder}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className='pl-10 pr-4 py-3 text-lg'
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Content */}
      <section className='py-20 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='max-w-4xl mx-auto'>
            {filteredCategories.length === 0 ? (
              <Card className='p-8 text-center'>
                <p className='text-gray-500'>
                  Aucun résultat trouvé pour "{searchTerm}"
                </p>
              </Card>
            ) : (
              <div className='space-y-12'>
                {filteredCategories.map((category, categoryIndex) => (
                  <div key={categoryIndex}>
                    <h2 className='text-2xl font-bold text-gray-900 mb-6'>
                      {category.title}
                    </h2>
                    <div className='space-y-4'>
                      {category.questions.map((item, questionIndex) => {
                        const questionId = `${categoryIndex}-${questionIndex}`
                        const isOpen = openQuestions.includes(questionId)

                        return (
                          <Card key={questionIndex} className='overflow-hidden'>
                            <button
                              className='w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors'
                              onClick={() => toggleQuestion(questionId)}
                            >
                              <h3 className='text-lg font-semibold text-gray-900 pr-4'>
                                {item.question}
                              </h3>
                              {isOpen ? (
                                <ChevronUp className='h-5 w-5 text-gray-500 flex-shrink-0' />
                              ) : (
                                <ChevronDown className='h-5 w-5 text-gray-500 flex-shrink-0' />
                              )}
                            </button>
                            {isOpen && (
                              <div className='px-6 pb-4'>
                                <div className='border-t pt-4'>
                                  <p className='text-gray-600 leading-relaxed'>
                                    {item.answer}
                                  </p>
                                </div>
                              </div>
                            )}
                          </Card>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className='py-20 bg-gray-50'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <Card className='p-8 text-center bg-gradient-to-r from-blue-50 to-purple-50'>
            <h2 className='text-2xl font-bold text-gray-900 mb-4'>
              {locale === 'fr'
                ? 'Vous ne trouvez pas votre réponse ?'
                : "Can't find your answer?"}
            </h2>
            <p className='text-gray-600 mb-6'>
              {locale === 'fr'
                ? 'Notre équipe support est là pour vous aider. Contactez-nous directement.'
                : 'Our support team is here to help. Contact us directly.'}
            </p>
            <div className='flex flex-col sm:flex-row gap-4 justify-center'>
              <a
                href={`/${locale}/contact`}
                className='px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium'
              >
                {locale === 'fr' ? 'Nous contacter' : 'Contact us'}
              </a>
              <a
                href='mailto:support@publimatik.com'
                className='px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors font-medium'
              >
                support@publimatik.com
              </a>
            </div>
          </Card>
        </div>
      </section>
    </MarketingLayout>
  )
}
