'use client'

import React from 'react'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { Button } from '@/components/ui/button'
import { Languages, Check, Loader2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface GlobalLanguageSwitcherProps {
  className?: string
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'sm' | 'default' | 'lg'
  showText?: boolean
}

export function GlobalLanguageSwitcher({
  className,
  variant = 'ghost',
  size = 'sm',
  showText = true,
}: GlobalLanguageSwitcherProps) {
  const { locale, setLocale, isInitialized } = useGlobalLocale()

  const languages = [
    { code: 'en' as const, name: 'English', flag: '🇺🇸' },
    { code: 'fr' as const, name: 'Français', flag: '🇫🇷' },
  ]

  const currentLanguage = languages.find(lang => lang.code === locale)

  const handleLanguageChange = async (newLocale: 'en' | 'fr') => {
    if (isInitialized && newLocale !== locale) {
      try {
        console.log(`[GlobalLanguageSwitcher] Changement: ${locale} → ${newLocale}`)
        await setLocale(newLocale)
      } catch (error) {
        console.error('Erreur changement langue:', error)
      }
    }
  }

  if (!isInitialized) {
    return (
      <Button
        variant={variant}
        size={size}
        className={cn('gap-2', className)}
        disabled
      >
        <Loader2 className="h-4 w-4 animate-spin" />
        {showText && <span className="hidden sm:inline-block">...</span>}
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
          aria-label="Changer de langue"
        >
          <Languages className="h-4 w-4" />
          {showText && (
            <span className="hidden sm:inline-block">
              {currentLanguage?.flag} {currentLanguage?.code.toUpperCase()}
            </span>
          )}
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

// Version compacte
export function CompactGlobalLanguageSwitcher({
  className,
}: {
  className?: string
}) {
  const { locale, setLocale, isInitialized } = useGlobalLocale()

  const toggleLanguage = async () => {
    if (isInitialized) {
      const newLocale = locale === 'en' ? 'fr' : 'en'
      try {
        await setLocale(newLocale)
      } catch (error) {
        console.error('Erreur changement langue:', error)
      }
    }
  }

  if (!isInitialized) {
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
      aria-label="Changer de langue"
    >
      <span className="text-sm font-medium">
        {locale === 'en' ? '🇫🇷' : '🇺🇸'}
      </span>
    </Button>
  )
}
