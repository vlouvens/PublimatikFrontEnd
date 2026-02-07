'use client'

import Link from 'next/link'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLocale } from '@/hooks/useLocale'
import { SimpleLanguageSwitcher } from '@/components/dashboard/simple-language-switcher'

interface HeaderProps {
  locale?: 'fr' | 'en'
}

export function MarketingHeader({ locale: propLocale }: HeaderProps) {
  const { locale: hookLocale, t, isInitialized } = useLocale()
  const locale = propLocale || hookLocale
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  const isActive = (path: string) => {
    return pathname === path || pathname === `/${locale}${path}`
  }

  if (!isInitialized) {
    return (
      <header className='sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md'>
        <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex h-16 items-center justify-between'>
            <div className='h-8 w-32 bg-gray-200 animate-pulse rounded'></div>
            <div className='hidden md:flex space-x-4'>
              {[1,2,3,4].map(i => (
                <div key={i} className='h-4 w-16 bg-gray-200 animate-pulse rounded'></div>
              ))}
            </div>
            <div className='h-8 w-24 bg-gray-200 animate-pulse rounded'></div>
          </div>
        </div>
      </header>
    )
  }

  return (
    <header className='sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md'>
      <div className='container mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex h-16 items-center justify-between'>
          {/* Logo */}
          <div className='flex items-center'>
            <Link href={`/${locale}`} className='flex items-center space-x-2'>
              <div className='h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center'>
                <span className='text-white font-bold text-sm'>P</span>
              </div>
              <span className='text-xl font-bold text-gray-900'>
                Publimatik
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className='hidden md:flex items-center space-x-8'>
            <Link
              href={`/features`}
              className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                isActive('/features') ? 'text-blue-600' : 'text-gray-700'
              }`}
            >
              {t('marketing.nav.features', 'Features')}
            </Link>
            <Link
              href={`/pricing`}
              className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                isActive('/pricing') ? 'text-blue-600' : 'text-gray-700'
              }`}
            >
              {t('marketing.nav.pricing', 'Pricing')}
            </Link>
            <Link
              href={`/about`}
              className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                isActive('/about') ? 'text-blue-600' : 'text-gray-700'
              }`}
            >
              {t('marketing.nav.about', 'About')}
            </Link>
            <Link
              href={`/blog`}
              className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                isActive('/blog') ? 'text-blue-600' : 'text-gray-700'
              }`}
            >
              {t('marketing.nav.blog', 'Blog')}
            </Link>
            <Link
              href={`/faq`}
              className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                isActive('/faq') ? 'text-blue-600' : 'text-gray-700'
              }`}
            >
              {t('marketing.nav.faq', 'FAQ')}
            </Link>
            <Link
              href={`/contact`}
              className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                isActive('/contact') ? 'text-blue-600' : 'text-gray-700'
              }`}
            >
              {t('marketing.nav.contact', 'Contact')}
            </Link>
          </nav>

          {/* Language Switcher & CTA */}
          <div className='hidden md:flex items-center space-x-4'>
            {/* Language Switcher */}
            <SimpleLanguageSwitcher variant="ghost" size="sm" />

            <Link
              href='/login'
              className='text-sm font-medium text-gray-700 hover:text-blue-600'
            >
              {t('marketing.nav.login', 'Sign In')}
            </Link>
            <Link
              href='/register'
              className='inline-flex items-center justify-center h-10 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90'
            >
              {t('marketing.nav.register', 'Get Started')}
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className='md:hidden p-2'
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className='h-6 w-6' />
            ) : (
              <Menu className='h-6 w-6' />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className='md:hidden border-t bg-white'>
            <div className='px-2 pt-2 pb-3 space-y-1'>
              <Link
                href={`/${locale}/features`}
                className='block px-3 py-2 text-base font-medium text-gray-700 hover:text-blue-600'
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t.features}
              </Link>
              <Link
                href={`/${locale}/pricing`}
                className='block px-3 py-2 text-base font-medium text-gray-700 hover:text-blue-600'
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t.pricing}
              </Link>
              <Link
                href={`/${locale}/about`}
                className='block px-3 py-2 text-base font-medium text-gray-700 hover:text-blue-600'
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t.about}
              </Link>
              <Link
                href={`/${locale}/blog`}
                className='block px-3 py-2 text-base font-medium text-gray-700 hover:text-blue-600'
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t.blog}
              </Link>
              <Link
                href={`/${locale}/faq`}
                className='block px-3 py-2 text-base font-medium text-gray-700 hover:text-blue-600'
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t.faq}
              </Link>
              <Link
                href={`/${locale}/contact`}
                className='block px-3 py-2 text-base font-medium text-gray-700 hover:text-blue-600'
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t.contact}
              </Link>
              <div className='pt-4 border-t'>
                <Link
                  href='/login'
                  className='block px-3 py-2 text-base font-medium text-gray-700'
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t.login}
                </Link>
                <Link
                  href='/register'
                  className='block px-3 py-2 text-base font-medium text-blue-600'
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t.register}
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
