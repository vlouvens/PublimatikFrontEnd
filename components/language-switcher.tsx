'use client'

import { useLocale } from '@/hooks/useLocale'
import { locales, type Locale } from '@/i18n'
import { Globe } from 'lucide-react'

const languageNames = {
  fr: 'Français',
  en: 'English',
}

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale()

  const handleLanguageChange = (newLocale: Locale) => {
    setLocale(newLocale)
  }

  return (
    <div className='flex items-center space-x-2'>
      <Globe className='h-4 w-4 text-gray-500' />
      <select
        value={locale}
        onChange={e => handleLanguageChange(e.target.value as Locale)}
        className='text-sm border border-gray-300 rounded-md px-2 py-1 bg-white'
        aria-label='Sélectionner la langue'
        title='Sélectionner la langue'
      >
        {locales.map(loc => (
          <option key={loc} value={loc}>
            {languageNames[loc]}
          </option>
        ))}
      </select>
    </div>
  )
}
