'use client'

import React from 'react'
import { useI18nContext } from '@/components/providers/InternationalizationProvider'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Languages, Check, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LanguageSwitcherProps {
  className?: string
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'sm' | 'default' | 'lg'
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  className,
  variant = 'ghost',
  size = 'sm',
}) => {
  const { locale, setLocale, t, loading } = useI18nContext()

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
  ] as const

  const currentLanguage = languages.find(lang => lang.code === locale)

  const handleLanguageChange = async (newLocale: 'en' | 'fr') => {
    if (newLocale !== locale && !loading) {
      await setLocale(newLocale)
    }
  }

  if (loading) {
    return (
      <Button
        variant={variant}
        size={size}
        className={cn('gap-2', className)}
        disabled
      >
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="hidden sm:inline-block">Chargement...</span>
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size={size}
          className={cn('gap-2', className)}
          aria-label={t('settings.language', 'Language')}
        >
          <Languages className="h-4 w-4" />
          <span className="hidden sm:inline-block">
            {currentLanguage?.flag} {currentLanguage?.code.toUpperCase()}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {languages.map((language) => (
          <DropdownMenuItem
            key={language.code}
            onClick={() => handleLanguageChange(language.code)}
            className={cn(
              'flex items-center justify-between cursor-pointer',
              locale === language.code && 'bg-accent'
            )}
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">{language.flag}</span>
              <span className="font-medium">{language.name}</span>
            </div>
            {locale === language.code && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// Composant compact pour les espaces restreints
export const CompactLanguageSwitcher: React.FC<{
  className?: string
}> = ({ className }) => {
  const { locale, setLocale, loading } = useI18nContext()

  const toggleLanguage = async () => {
    if (!loading) {
      const newLocale = locale === 'en' ? 'fr' : 'en'
      await setLocale(newLocale)
    }
  }

  if (loading) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className={cn('h-8 w-8 p-0', className)}
        disabled
      >
        <Loader2 className="h-4 w-4 animate-spin" />
      </Button>
    )
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      className={cn('h-8 w-8 p-0', className)}
      aria-label="Toggle language"
    >
      <span className="text-sm font-medium">
        {locale === 'en' ? '🇫🇷' : '🇺🇸'}
      </span>
    </Button>
  )
}
