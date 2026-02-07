import { ReactNode } from 'react'
import { MarketingHeader } from './header'
import { MarketingFooter } from './footer'

interface MarketingLayoutProps {
  children: ReactNode
  locale?: 'fr' | 'en'
}

export function MarketingLayout({
  children,
  locale = 'fr',
}: MarketingLayoutProps) {
  return (
    <div className='min-h-screen flex flex-col'>
      <MarketingHeader locale={locale} />
      <main className='flex-1'>{children}</main>
      <MarketingFooter locale={locale} />
    </div>
  )
}
