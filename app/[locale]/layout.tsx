import { ReactNode } from 'react'
import { notFound } from 'next/navigation'

interface LocaleLayoutProps {
  children: ReactNode
  params: { locale: string }
}

const locales = ['fr', 'en']

export function generateStaticParams() {
  return locales.map(locale => ({ locale }))
}

export default function LocaleLayout({
  children,
  params: { locale },
}: LocaleLayoutProps) {
  // Vérifier que la locale est valide
  if (!locales.includes(locale)) {
    notFound()
  }

  return children
}
