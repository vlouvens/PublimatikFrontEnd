import { MarketingLayout } from '@/components/marketing/layout'
import { Card } from '@/components/ui/card'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

interface PrivacyPageProps {
  params: { locale: 'fr' | 'en' }
}

const content = {
  fr: {
    title: 'Politique de confidentialité',
    lastUpdated: 'Dernière mise à jour : 15 janvier 2024',
    backToSite: 'Retour au site',
    sections: [
      {
        title: '1. Collecte des informations',
        content: `
        <p>Nous collectons les informations suivantes :</p>
        <ul>
          <li>Informations d'identification personnelle (nom, adresse email, téléphone)</li>
          <li>Informations d'utilisation de notre service</li>
          <li>Données techniques (adresse IP, type de navigateur, système d'exploitation)</li>
          <li>Cookies et technologies similaires</li>
        </ul>
        `,
      },
      {
        title: '2. Utilisation des informations',
        content: `
        <p>Nous utilisons vos informations pour :</p>
        <ul>
          <li>Fournir et améliorer nos services</li>
          <li>Traiter vos demandes et transactions</li>
          <li>Vous envoyer des communications importantes</li>
          <li>Analyser l'utilisation de notre plateforme</li>
          <li>Respecter nos obligations légales</li>
        </ul>
        `,
      },
      {
        title: '3. Partage des informations',
        content: `
        <p>Nous ne vendons jamais vos données personnelles. Nous pouvons partager vos informations dans les cas suivants :</p>
        <ul>
          <li>Avec votre consentement explicite</li>
          <li>Avec nos prestataires de services (hébergement, paiement, analytics)</li>
          <li>Pour respecter une obligation légale</li>
          <li>Pour protéger nos droits et ceux de nos utilisateurs</li>
        </ul>
        `,
      },
      {
        title: '4. Sécurité des données',
        content: `
        <p>Nous mettons en place des mesures de sécurité appropriées :</p>
        <ul>
          <li>Chiffrement des données en transit et au repos</li>
          <li>Accès restreint aux données personnelles</li>
          <li>Surveillance continue de nos systèmes</li>
          <li>Audits de sécurité réguliers</li>
        </ul>
        `,
      },
      {
        title: '5. Vos droits',
        content: `
        <p>Conformément au RGPD, vous avez le droit de :</p>
        <ul>
          <li>Accéder à vos données personnelles</li>
          <li>Rectifier des informations inexactes</li>
          <li>Supprimer vos données (droit à l'oubli)</li>
          <li>Limiter le traitement de vos données</li>
          <li>Portabilité de vos données</li>
          <li>Vous opposer au traitement</li>
        </ul>
        <p>Pour exercer ces droits, contactez-nous à : privacy@publimatik.com</p>
        `,
      },
      {
        title: '6. Cookies',
        content: `
        <p>Nous utilisons des cookies pour :</p>
        <ul>
          <li>Maintenir votre session connectée</li>
          <li>Analyser le trafic du site</li>
          <li>Améliorer votre expérience utilisateur</li>
          <li>Personnaliser le contenu</li>
        </ul>
        <p>Vous pouvez gérer vos préférences de cookies dans les paramètres de votre navigateur.</p>
        `,
      },
      {
        title: '7. Modifications',
        content: `
        <p>Nous pouvons modifier cette politique de confidentialité à tout moment. Les modifications importantes vous seront notifiées par email ou via notre plateforme.</p>
        `,
      },
      {
        title: '8. Contact',
        content: `
        <p>Pour toute question concernant cette politique :</p>
        <ul>
          <li>Email : privacy@publimatik.com</li>
          <li>Adresse : 123 Avenue des Entrepreneurs, 75001 Paris, France</li>
          <li>Délégué à la protection des données : dpo@publimatik.com</li>
        </ul>
        `,
      },
    ],
  },
  en: {
    title: 'Privacy Policy',
    lastUpdated: 'Last updated: January 15, 2024',
    backToSite: 'Back to site',
    sections: [
      {
        title: '1. Information Collection',
        content: `
        <p>We collect the following information:</p>
        <ul>
          <li>Personal identification information (name, email address, phone)</li>
          <li>Service usage information</li>
          <li>Technical data (IP address, browser type, operating system)</li>
          <li>Cookies and similar technologies</li>
        </ul>
        `,
      },
      {
        title: '2. Use of Information',
        content: `
        <p>We use your information to:</p>
        <ul>
          <li>Provide and improve our services</li>
          <li>Process your requests and transactions</li>
          <li>Send you important communications</li>
          <li>Analyze platform usage</li>
          <li>Comply with legal obligations</li>
        </ul>
        `,
      },
      {
        title: '3. Information Sharing',
        content: `
        <p>We never sell your personal data. We may share your information in the following cases:</p>
        <ul>
          <li>With your explicit consent</li>
          <li>With our service providers (hosting, payment, analytics)</li>
          <li>To comply with legal obligations</li>
          <li>To protect our rights and those of our users</li>
        </ul>
        `,
      },
      {
        title: '4. Data Security',
        content: `
        <p>We implement appropriate security measures:</p>
        <ul>
          <li>Data encryption in transit and at rest</li>
          <li>Restricted access to personal data</li>
          <li>Continuous monitoring of our systems</li>
          <li>Regular security audits</li>
        </ul>
        `,
      },
      {
        title: '5. Your Rights',
        content: `
        <p>In accordance with GDPR, you have the right to:</p>
        <ul>
          <li>Access your personal data</li>
          <li>Rectify inaccurate information</li>
          <li>Delete your data (right to be forgotten)</li>
          <li>Limit data processing</li>
          <li>Data portability</li>
          <li>Object to processing</li>
        </ul>
        <p>To exercise these rights, contact us at: privacy@publimatik.com</p>
        `,
      },
      {
        title: '6. Cookies',
        content: `
        <p>We use cookies to:</p>
        <ul>
          <li>Maintain your logged-in session</li>
          <li>Analyze site traffic</li>
          <li>Improve your user experience</li>
          <li>Personalize content</li>
        </ul>
        <p>You can manage your cookie preferences in your browser settings.</p>
        `,
      },
      {
        title: '7. Changes',
        content: `
        <p>We may modify this privacy policy at any time. Important changes will be notified to you by email or via our platform.</p>
        `,
      },
      {
        title: '8. Contact',
        content: `
        <p>For any questions regarding this policy:</p>
        <ul>
          <li>Email: privacy@publimatik.com</li>
          <li>Address: 123 Avenue des Entrepreneurs, 75001 Paris, France</li>
          <li>Data Protection Officer: dpo@publimatik.com</li>
        </ul>
        `,
      },
    ],
  },
}

export default function PrivacyPage({ params }: PrivacyPageProps) {
  const locale = params?.locale || 'fr'
  const t = content[locale]

  return (
    <MarketingLayout locale={locale}>
      <section className='py-20 bg-white'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='max-w-4xl mx-auto'>
            <Link
              href={`/${locale}`}
              className='inline-flex items-center text-blue-600 hover:text-blue-700 mb-8'
            >
              <ArrowLeft className='mr-2 h-4 w-4' />
              {t.backToSite}
            </Link>

            <div className='mb-8'>
              <h1 className='text-3xl md:text-4xl font-bold text-gray-900 mb-4'>
                {t.title}
              </h1>
              <p className='text-gray-600'>{t.lastUpdated}</p>
            </div>

            <div className='space-y-8'>
              {t.sections.map((section, index) => (
                <Card key={index} className='p-8'>
                  <h2 className='text-xl font-semibold text-gray-900 mb-4'>
                    {section.title}
                  </h2>
                  <div
                    className='prose prose-gray max-w-none'
                    dangerouslySetInnerHTML={{ __html: section.content }}
                  />
                </Card>
              ))}
            </div>

            <div className='mt-12 p-6 bg-blue-50 rounded-lg'>
              <h3 className='text-lg font-semibold text-gray-900 mb-2'>
                {locale === 'fr' ? 'Questions ?' : 'Questions?'}
              </h3>
              <p className='text-gray-600 mb-4'>
                {locale === 'fr'
                  ? "Si vous avez des questions concernant cette politique de confidentialité, n'hésitez pas à nous contacter."
                  : 'If you have questions about this privacy policy, please contact us.'}
              </p>
              <Link
                href={`/${locale}/contact`}
                className='text-blue-600 hover:text-blue-700 font-medium'
              >
                {locale === 'fr' ? 'Nous contacter' : 'Contact us'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
