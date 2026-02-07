import { MarketingLayout } from '@/components/marketing/layout'
import { Card } from '@/components/ui/card'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

interface TermsPageProps {
  params: { locale: 'fr' | 'en' }
}

const content = {
  fr: {
    title: "Conditions générales d'utilisation",
    lastUpdated: 'Dernière mise à jour : 15 janvier 2024',
    backToSite: 'Retour au site',
    sections: [
      {
        title: '1. Objet',
        content: `
        <p>Les présentes conditions générales d'utilisation (CGU) régissent l'utilisation de la plateforme Publimatik, éditée par Publimatik SAS.</p>
        <p>L'utilisation de nos services implique l'acceptation pleine et entière de ces conditions.</p>
        `,
      },
      {
        title: '2. Définitions',
        content: `
        <ul>
          <li><strong>Plateforme :</strong> Le service Publimatik accessible via publimatik.com</li>
          <li><strong>Utilisateur :</strong> Toute personne utilisant la plateforme</li>
          <li><strong>Contenu :</strong> Tout élément publié via la plateforme</li>
          <li><strong>Services :</strong> L'ensemble des fonctionnalités proposées</li>
        </ul>
        `,
      },
      {
        title: '3. Accès au service',
        content: `
        <p>L'accès à Publimatik nécessite :</p>
        <ul>
          <li>Être âgé de 18 ans minimum ou avoir l'autorisation parentale</li>
          <li>Créer un compte avec des informations exactes</li>
          <li>Respecter les présentes conditions</li>
          <li>Disposer d'une connexion internet</li>
        </ul>
        `,
      },
      {
        title: '4. Utilisation du service',
        content: `
        <p>L'utilisateur s'engage à :</p>
        <ul>
          <li>Utiliser le service conformément à sa destination</li>
          <li>Ne pas porter atteinte aux droits de tiers</li>
          <li>Respecter la législation en vigueur</li>
          <li>Ne pas tenter de contourner les mesures de sécurité</li>
          <li>Signaler tout dysfonctionnement ou abus</li>
        </ul>
        `,
      },
      {
        title: '5. Contenu utilisateur',
        content: `
        <p>Concernant le contenu que vous publiez :</p>
        <ul>
          <li>Vous conservez tous vos droits sur votre contenu</li>
          <li>Vous garantissez disposer des droits nécessaires</li>
          <li>Vous nous accordez une licence d'utilisation limitée</li>
          <li>Nous ne sommes pas responsables de votre contenu</li>
          <li>Nous pouvons supprimer tout contenu inapproprié</li>
        </ul>
        `,
      },
      {
        title: '6. Tarification',
        content: `
        <p>Nos services sont disponibles selon différents plans :</p>
        <ul>
          <li>Plan gratuit avec fonctionnalités limitées</li>
          <li>Plans payants avec facturation mensuelle ou annuelle</li>
          <li>Tarifs consultables sur notre site</li>
          <li>Possibilité de modification avec préavis</li>
          <li>Remboursement selon nos conditions</li>
        </ul>
        `,
      },
      {
        title: '7. Résiliation',
        content: `
        <p>Le compte peut être résilié :</p>
        <ul>
          <li>À tout moment par l'utilisateur depuis son compte</li>
          <li>Par Publimatik en cas de violation des CGU</li>
          <li>Sans préavis en cas d'usage frauduleux</li>
          <li>Les données seront supprimées selon notre politique</li>
        </ul>
        `,
      },
      {
        title: '8. Responsabilité',
        content: `
        <p>Nos responsabilités et limitations :</p>
        <ul>
          <li>Nous nous efforçons d'assurer la disponibilité du service</li>
          <li>Nous ne garantissons pas l'absence d'interruptions</li>
          <li>Notre responsabilité est limitée au montant payé</li>
          <li>Vous êtes responsable de vos publications</li>
          <li>Nous ne sommes pas responsables des plateformes tierces</li>
        </ul>
        `,
      },
      {
        title: '9. Propriété intellectuelle',
        content: `
        <p>Concernant la propriété intellectuelle :</p>
        <ul>
          <li>Publimatik est propriétaire de sa plateforme</li>
          <li>Vous conservez vos droits sur votre contenu</li>
          <li>Respectez les droits de propriété intellectuelle</li>
          <li>Signalez toute violation à contact@publimatik.com</li>
        </ul>
        `,
      },
      {
        title: '10. Droit applicable',
        content: `
        <p>Les présentes CGU sont soumises au droit français. Tout litige sera soumis aux tribunaux compétents de Paris.</p>
        `,
      },
    ],
  },
  en: {
    title: 'Terms of Service',
    lastUpdated: 'Last updated: January 15, 2024',
    backToSite: 'Back to site',
    sections: [
      {
        title: '1. Purpose',
        content: `
        <p>These Terms of Service (ToS) govern the use of the Publimatik platform, published by Publimatik SAS.</p>
        <p>Using our services implies full acceptance of these terms.</p>
        `,
      },
      {
        title: '2. Definitions',
        content: `
        <ul>
          <li><strong>Platform:</strong> The Publimatik service accessible via publimatik.com</li>
          <li><strong>User:</strong> Any person using the platform</li>
          <li><strong>Content:</strong> Any element published via the platform</li>
          <li><strong>Services:</strong> All the features offered</li>
        </ul>
        `,
      },
      {
        title: '3. Service Access',
        content: `
        <p>Access to Publimatik requires:</p>
        <ul>
          <li>Being at least 18 years old or having parental authorization</li>
          <li>Creating an account with accurate information</li>
          <li>Respecting these terms</li>
          <li>Having an internet connection</li>
        </ul>
        `,
      },
      {
        title: '4. Service Usage',
        content: `
        <p>The user agrees to:</p>
        <ul>
          <li>Use the service in accordance with its intended purpose</li>
          <li>Not infringe on third party rights</li>
          <li>Respect applicable legislation</li>
          <li>Not attempt to bypass security measures</li>
          <li>Report any malfunction or abuse</li>
        </ul>
        `,
      },
      {
        title: '5. User Content',
        content: `
        <p>Regarding the content you publish:</p>
        <ul>
          <li>You retain all rights to your content</li>
          <li>You guarantee having the necessary rights</li>
          <li>You grant us a limited use license</li>
          <li>We are not responsible for your content</li>
          <li>We may remove inappropriate content</li>
        </ul>
        `,
      },
      {
        title: '6. Pricing',
        content: `
        <p>Our services are available under different plans:</p>
        <ul>
          <li>Free plan with limited features</li>
          <li>Paid plans with monthly or annual billing</li>
          <li>Prices available on our website</li>
          <li>Possibility of modification with notice</li>
          <li>Refund according to our conditions</li>
        </ul>
        `,
      },
      {
        title: '7. Termination',
        content: `
        <p>The account can be terminated:</p>
        <ul>
          <li>At any time by the user from their account</li>
          <li>By Publimatik in case of ToS violation</li>
          <li>Without notice in case of fraudulent use</li>
          <li>Data will be deleted according to our policy</li>
        </ul>
        `,
      },
      {
        title: '8. Liability',
        content: `
        <p>Our responsibilities and limitations:</p>
        <ul>
          <li>We strive to ensure service availability</li>
          <li>We do not guarantee absence of interruptions</li>
          <li>Our liability is limited to the amount paid</li>
          <li>You are responsible for your publications</li>
          <li>We are not responsible for third-party platforms</li>
        </ul>
        `,
      },
      {
        title: '9. Intellectual Property',
        content: `
        <p>Regarding intellectual property:</p>
        <ul>
          <li>Publimatik owns its platform</li>
          <li>You retain rights to your content</li>
          <li>Respect intellectual property rights</li>
          <li>Report any violation to contact@publimatik.com</li>
        </ul>
        `,
      },
      {
        title: '10. Applicable Law',
        content: `
        <p>These ToS are subject to French law. Any dispute will be submitted to the competent courts of Paris.</p>
        `,
      },
    ],
  },
}

export default function TermsPage({ params }: TermsPageProps) {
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
                  ? "Si vous avez des questions concernant ces conditions d'utilisation, n'hésitez pas à nous contacter."
                  : 'If you have questions about these terms of service, please contact us.'}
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
