import { MarketingLayout } from '@/components/marketing/layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageCircle,
  HelpCircle,
  Briefcase,
} from 'lucide-react'

interface ContactPageProps {
  params: { locale: 'fr' | 'en' }
}

const content = {
  fr: {
    hero: {
      title: 'Contactez-nous',
      subtitle: 'Nous sommes là pour vous aider',
      description:
        'Une question ? Un problème ? Notre équipe est là pour vous accompagner dans votre réussite.',
    },
    contact: {
      title: 'Parlons de votre projet',
      description:
        'Remplissez le formulaire ci-dessous et nous vous répondrons dans les plus brefs délais.',
      form: {
        name: 'Nom complet',
        namePlaceholder: 'Votre nom',
        email: 'Email',
        emailPlaceholder: 'votre@email.com',
        company: 'Entreprise',
        companyPlaceholder: 'Nom de votre entreprise (optionnel)',
        subject: 'Sujet',
        subjectPlaceholder: 'En quoi pouvons-nous vous aider ?',
        message: 'Message',
        messagePlaceholder: 'Décrivez votre demande en détail...',
        submit: 'Envoyer le message',
      },
    },
    info: {
      title: 'Informations de contact',
      items: [
        {
          icon: Mail,
          title: 'Email',
          content: 'contact@publimatik.com',
          subtitle: 'Nous répondons sous 24h',
        },
        {
          icon: Phone,
          title: 'Téléphone',
          content: '+33 1 23 45 67 89',
          subtitle: 'Lun-Ven 9h-18h',
        },
        {
          icon: MapPin,
          title: 'Adresse',
          content: '123 Avenue des Entrepreneurs\n75001 Quebec, Canada',
          subtitle: 'Siège social',
        },
        {
          icon: Clock,
          title: 'Horaires',
          content: 'Lundi - Vendredi\n9h00 - 18h00',
          subtitle: 'Support client',
        },
      ],
    },
    support: {
      title: 'Types de demandes',
      items: [
        {
          icon: HelpCircle,
          title: 'Support technique',
          description:
            "Aide avec l'utilisation de Publimatik, bugs, problèmes de connexion.",
        },
        {
          icon: Briefcase,
          title: 'Ventes & Partenariats',
          description:
            'Questions sur les tarifs, démonstrations, partenariats commerciaux.',
        },
        {
          icon: MessageCircle,
          title: 'Feedback & Suggestions',
          description:
            'Vos idées pour améliorer Publimatik, nouvelles fonctionnalités.',
        },
      ],
    },
    faq: {
      title: 'Questions fréquentes',
      description: 'Consultez notre FAQ pour des réponses rapides',
      button: 'Voir la FAQ',
    },
  },
  en: {
    hero: {
      title: 'Contact us',
      subtitle: "We're here to help",
      description:
        'A question? A problem? Our team is here to support you in your success.',
    },
    contact: {
      title: "Let's talk about your project",
      description:
        "Fill out the form below and we'll get back to you as soon as possible.",
      form: {
        name: 'Full name',
        namePlaceholder: 'Your name',
        email: 'Email',
        emailPlaceholder: 'your@email.com',
        company: 'Company',
        companyPlaceholder: 'Your company name (optional)',
        subject: 'Subject',
        subjectPlaceholder: 'How can we help you?',
        message: 'Message',
        messagePlaceholder: 'Describe your request in detail...',
        submit: 'Send message',
      },
    },
    info: {
      title: 'Contact information',
      items: [
        {
          icon: Mail,
          title: 'Email',
          content: 'contact@publimatik.com',
          subtitle: 'We respond within 24h',
        },
        {
          icon: Phone,
          title: 'Phone',
          content: '+33 1 23 45 67 89',
          subtitle: 'Mon-Fri 9am-6pm',
        },
        {
          icon: MapPin,
          title: 'Address',
          content: '123 Avenue des Entrepreneurs\n75001 Paris, France',
          subtitle: 'Headquarters',
        },
        {
          icon: Clock,
          title: 'Hours',
          content: 'Monday - Friday\n9:00am - 6:00pm',
          subtitle: 'Customer support',
        },
      ],
    },
    support: {
      title: 'Request types',
      items: [
        {
          icon: HelpCircle,
          title: 'Technical support',
          description: 'Help with using Publimatik, bugs, connection problems.',
        },
        {
          icon: Briefcase,
          title: 'Sales & Partnerships',
          description:
            'Questions about pricing, demonstrations, commercial partnerships.',
        },
        {
          icon: MessageCircle,
          title: 'Feedback & Suggestions',
          description: 'Your ideas to improve Publimatik, new features.',
        },
      ],
    },
    faq: {
      title: 'Frequently asked questions',
      description: 'Check our FAQ for quick answers',
      button: 'View FAQ',
    },
  },
}

export default function ContactPage({ params }: ContactPageProps) {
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

      {/* Contact Section */}
      <section className='py-20 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='grid lg:grid-cols-2 gap-16'>
            {/* Contact Form */}
            <div>
              <h2 className='text-3xl font-bold text-gray-900 mb-4'>
                {t.contact.title}
              </h2>
              <p className='text-gray-600 mb-8'>{t.contact.description}</p>

              <form className='space-y-6'>
                <div className='grid md:grid-cols-2 gap-6'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      {t.contact.form.name}
                    </label>
                    <Input
                      type='text'
                      placeholder={t.contact.form.namePlaceholder}
                      required
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      {t.contact.form.email}
                    </label>
                    <Input
                      type='email'
                      placeholder={t.contact.form.emailPlaceholder}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    {t.contact.form.company}
                  </label>
                  <Input
                    type='text'
                    placeholder={t.contact.form.companyPlaceholder}
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    {t.contact.form.subject}
                  </label>
                  <Input
                    type='text'
                    placeholder={t.contact.form.subjectPlaceholder}
                    required
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    {t.contact.form.message}
                  </label>
                  <textarea
                    rows={6}
                    className='w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                    placeholder={t.contact.form.messagePlaceholder}
                    required
                  />
                </div>

                <Button type='submit' className='w-full' size='lg'>
                  <Send className='mr-2 h-5 w-5' />
                  {t.contact.form.submit}
                </Button>
              </form>
            </div>

            {/* Contact Info */}
            <div>
              <h2 className='text-3xl font-bold text-gray-900 mb-8'>
                {t.info.title}
              </h2>

              <div className='space-y-6'>
                {t.info.items.map((item, index) => {
                  const Icon = item.icon
                  return (
                    <Card key={index} className='p-6'>
                      <div className='flex items-start space-x-4'>
                        <div className='w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0'>
                          <Icon className='h-6 w-6 text-blue-600' />
                        </div>
                        <div>
                          <h3 className='text-lg font-semibold text-gray-900 mb-1'>
                            {item.title}
                          </h3>
                          <p className='text-gray-900 whitespace-pre-line mb-1'>
                            {item.content}
                          </p>
                          <p className='text-sm text-gray-500'>
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                    </Card>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Support Types */}
      <section className='py-20 bg-gray-50'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='text-center mb-16'>
            <h2 className='text-3xl md:text-4xl font-bold text-gray-900 mb-4'>
              {t.support.title}
            </h2>
          </div>

          <div className='grid md:grid-cols-3 gap-8'>
            {t.support.items.map((item, index) => {
              const Icon = item.icon
              return (
                <Card
                  key={index}
                  className='p-6 text-center hover:shadow-lg transition-shadow'
                >
                  <div className='w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4'>
                    <Icon className='h-8 w-8 text-purple-600' />
                  </div>
                  <h3 className='text-xl font-semibold text-gray-900 mb-2'>
                    {item.title}
                  </h3>
                  <p className='text-gray-600'>{item.description}</p>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* FAQ Link */}
      <section className='py-20 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <Card className='p-8 text-center bg-gradient-to-r from-blue-50 to-purple-50'>
            <h2 className='text-2xl font-bold text-gray-900 mb-4'>
              {t.faq.title}
            </h2>
            <p className='text-gray-600 mb-6'>{t.faq.description}</p>
            <Link
              href={`/${locale}/faq`}
              className='inline-flex items-center justify-center h-10 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground'
            >
              {t.faq.button}
            </Link>
          </Card>
        </div>
      </section>
    </MarketingLayout>
  )
}
