import Link from 'next/link'
import { Facebook, Twitter, Linkedin, Instagram, Mail } from 'lucide-react'

interface FooterProps {
  locale: 'fr' | 'en'
}

const footerContent = {
  fr: {
    product: {
      title: 'Produit',
      links: [
        { label: 'Fonctionnalités', href: '/features' },
        { label: 'Tarifs', href: '/pricing' },
        { label: 'FAQ', href: '/faq' },
        { label: 'Intégrations', href: '#' },
      ],
    },
    company: {
      title: 'Entreprise',
      links: [
        { label: 'À propos', href: '/about' },
        { label: 'Blog', href: '/blog' },
        { label: 'Carrières', href: '#' },
        { label: 'Contact', href: '/contact' },
      ],
    },
    support: {
      title: 'Support',
      links: [
        { label: "Centre d'aide", href: '#' },
        { label: 'Documentation', href: '#' },
        { label: 'Statut', href: '#' },
        { label: 'Communauté', href: '#' },
      ],
    },
    legal: {
      title: 'Légal',
      links: [
        { label: 'Confidentialité', href: '/legal/privacy-policy' },
        { label: 'Conditions', href: '/legal/terms' },
        { label: 'Cookies', href: '#' },
        { label: 'Sécurité', href: '#' },
      ],
    },
    description:
      'Publimatik aide les petites entreprises à planifier et gérer leur contenu marketing efficacement.',
    newsletter: {
      title: 'Restez informé',
      description: 'Recevez nos dernières actualités et conseils marketing.',
      placeholder: 'Votre email',
      button: "S'abonner",
    },
    copyright: '© 2025 Publimatik. Tous droits réservés.',
    madeWith: 'Fait avec ❤️ pour les entrepreneurs',
  },
  en: {
    product: {
      title: 'Product',
      links: [
        { label: 'Features', href: '/features' },
        { label: 'Pricing', href: '/pricing' },
        { label: 'FAQ', href: '/faq' },
        { label: 'Integrations', href: '#' },
      ],
    },
    company: {
      title: 'Company',
      links: [
        { label: 'About', href: '/about' },
        { label: 'Blog', href: '/blog' },
        { label: 'Careers', href: '#' },
        { label: 'Contact', href: '/contact' },
      ],
    },
    support: {
      title: 'Support',
      links: [
        { label: 'Help Center', href: '#' },
        { label: 'Documentation', href: '#' },
        { label: 'Status', href: '#' },
        { label: 'Community', href: '#' },
      ],
    },
    legal: {
      title: 'Legal',
      links: [
        { label: 'Privacy', href: '/legal/privacy-policy' },
        { label: 'Terms', href: '/legal/terms' },
        { label: 'Cookies', href: '#' },
        { label: 'Security', href: '#' },
      ],
    },
    description:
      'Publimatik helps small businesses plan and manage their marketing content efficiently.',
    newsletter: {
      title: 'Stay Updated',
      description: 'Get our latest news and marketing tips.',
      placeholder: 'Your email',
      button: 'Subscribe',
    },
    copyright: '© 2024 Publimatik. All rights reserved.',
    madeWith: 'Made with ❤️ for entrepreneurs',
  },
}

export function MarketingFooter({ locale = 'fr' }: FooterProps) {
  const t = footerContent[locale] || footerContent.fr

  return (
    <footer className='bg-gray-900 text-white'>
      <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
        {/* Main Footer Content */}
        <div className='py-16'>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8'>
            {/* Brand & Description */}
            <div className='lg:col-span-2'>
              <Link
                href={`/${locale}`}
                className='flex items-center space-x-2 mb-4'
              >
                <div className='h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center'>
                  <span className='text-white font-bold text-sm'>P</span>
                </div>
                <span className='text-xl font-bold'>Publimatik</span>
              </Link>
              <p className='text-gray-400 mb-6 max-w-sm'>{t.description}</p>

              {/* Social Links */}
              <div className='flex space-x-4'>
                <a
                  href='#'
                  className='text-gray-400 hover:text-white transition-colors'
                  aria-label='Facebook'
                >
                  <Facebook className='h-5 w-5' />
                </a>
                <a
                  href='#'
                  className='text-gray-400 hover:text-white transition-colors'
                  aria-label='Twitter'
                >
                  <Twitter className='h-5 w-5' />
                </a>
                <a
                  href='#'
                  className='text-gray-400 hover:text-white transition-colors'
                  aria-label='LinkedIn'
                >
                  <Linkedin className='h-5 w-5' />
                </a>
                <a
                  href='#'
                  className='text-gray-400 hover:text-white transition-colors'
                  aria-label='Instagram'
                >
                  <Instagram className='h-5 w-5' />
                </a>
                <a
                  href='mailto:contact@publimatik.com'
                  className='text-gray-400 hover:text-white transition-colors'
                  aria-label='Email'
                >
                  <Mail className='h-5 w-5' />
                </a>
              </div>
            </div>

            {/* Product */}
            <div>
              <h3 className='font-semibold mb-4'>{t.product.title}</h3>
              <ul className='space-y-2'>
                {t.product.links.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={`/${locale}${link.href}`}
                      className='text-gray-400 hover:text-white transition-colors text-sm'
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h3 className='font-semibold mb-4'>{t.company.title}</h3>
              <ul className='space-y-2'>
                {t.company.links.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={`/${locale}${link.href}`}
                      className='text-gray-400 hover:text-white transition-colors text-sm'
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className='font-semibold mb-4'>{t.support.title}</h3>
              <ul className='space-y-2'>
                {t.support.links.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={link.href}
                      className='text-gray-400 hover:text-white transition-colors text-sm'
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3 className='font-semibold mb-4'>{t.legal.title}</h3>
              <ul className='space-y-2'>
                {t.legal.links.map((link, index) => (
                  <li key={index}>
                    <Link
                      href={`/${locale}${link.href}`}
                      className='text-gray-400 hover:text-white transition-colors text-sm'
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Newsletter */}
          <div className='mt-12 pt-8 border-t border-gray-800'>
            <div className='max-w-md'>
              <h3 className='font-semibold mb-2'>{t.newsletter.title}</h3>
              <p className='text-gray-400 text-sm mb-4'>
                {t.newsletter.description}
              </p>
              <form className='flex space-x-2'>
                <input
                  type='email'
                  placeholder={t.newsletter.placeholder}
                  className='flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                />
                <button
                  type='submit'
                  className='px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md text-sm font-medium transition-colors'
                >
                  {t.newsletter.button}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className='py-6 border-t border-gray-800'>
          <div className='flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0'>
            <p className='text-gray-400 text-sm'>{t.copyright}</p>
            <p className='text-gray-400 text-sm'>{t.madeWith}</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
