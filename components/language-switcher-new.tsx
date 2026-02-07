import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useLocale } from '@/hooks/useLocale'
import { useTranslation } from '@/hooks/useInternationalization'
import { Languages, Globe, Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

// Types des langues supportées
export type SupportedLocale = 'fr' | 'en'

// Configuration des langues
const SUPPORTED_LOCALES: Array<{
  code: SupportedLocale
  name: string
  nativeName: string
  flag: string
}> = [
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
]

interface LanguageSwitcherProps {
  variant?: 'default' | 'minimal' | 'compact'
  showFlag?: boolean
  showNativeName?: boolean
  className?: string
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'default',
  showFlag = true,
  showNativeName = true,
  className,
}) => {
  const { locale: currentLocaleValue } = useLocale()
  const { t } = useTranslation()
  const [isChanging, setIsChanging] = useState(false)

  const currentLocale =
    SUPPORTED_LOCALES.find(l => l.code === currentLocaleValue) ||
    SUPPORTED_LOCALES[0]

  const handleLanguageChange = async (newLocale: string) => {
    if (newLocale === currentLocaleValue || isChanging) return

    setIsChanging(true)

    try {
      // Rediriger vers la nouvelle langue
      const currentPath = window.location.pathname
      const newPath = currentPath.replace(
        `/${currentLocaleValue}`,
        `/${newLocale}`
      )
      window.location.href = newPath
    } catch (error) {
      console.error('Failed to change language:', error)
      setIsChanging(false)
    }
  }

  // Variante minimale - juste les drapeaux
  if (variant === 'minimal') {
    return (
      <div className={cn('flex items-center gap-1', className)}>
        {SUPPORTED_LOCALES.map(localeOption => (
          <Button
            key={localeOption.code}
            variant={
              currentLocaleValue === localeOption.code ? 'default' : 'ghost'
            }
            size='sm'
            onClick={() => handleLanguageChange(localeOption.code)}
            disabled={isChanging}
            className='h-8 w-8 p-0'
            title={`${t('common.switch_to')} ${localeOption.nativeName}`}
          >
            <span className='text-base'>{localeOption.flag}</span>
          </Button>
        ))}
      </div>
    )
  }

  // Variante compacte - select simple
  if (variant === 'compact') {
    return (
      <Select value={currentLocaleValue} onValueChange={handleLanguageChange}>
        <SelectTrigger className={cn('w-20', className)}>
          <SelectValue>
            <div className='flex items-center gap-1'>
              {showFlag && (
                <span className='text-sm'>{currentLocale.flag}</span>
              )}
              <span className='text-xs uppercase'>{currentLocaleValue}</span>
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {SUPPORTED_LOCALES.map(localeOption => (
            <SelectItem key={localeOption.code} value={localeOption.code}>
              <div className='flex items-center gap-2'>
                <span>{localeOption.flag}</span>
                <span>{localeOption.code.toUpperCase()}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  }

  // Variante par défaut - select complet
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Select value={currentLocaleValue} onValueChange={handleLanguageChange}>
        <SelectTrigger className='w-[140px]'>
          <div className='flex items-center gap-2'>
            <Globe className='h-4 w-4' />
            <SelectValue>
              <div className='flex items-center gap-2'>
                {showFlag && <span>{currentLocale.flag}</span>}
                <span>
                  {showNativeName
                    ? currentLocale.nativeName
                    : currentLocale.name}
                </span>
              </div>
            </SelectValue>
          </div>
        </SelectTrigger>
        <SelectContent>
          {SUPPORTED_LOCALES.map(localeOption => (
            <SelectItem key={localeOption.code} value={localeOption.code}>
              <div className='flex items-center justify-between w-full'>
                <div className='flex items-center gap-3'>
                  <span className='text-lg'>{localeOption.flag}</span>
                  <div className='flex flex-col'>
                    <span className='font-medium'>
                      {localeOption.nativeName}
                    </span>
                    <span className='text-sm text-muted-foreground'>
                      {localeOption.name}
                    </span>
                  </div>
                </div>
                {currentLocaleValue === localeOption.code && (
                  <Check className='h-4 w-4 text-primary' />
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {isChanging && (
        <Badge variant='secondary' className='text-xs'>
          {t('common.loading')}
        </Badge>
      )}
    </div>
  )
}

// Composant d'affichage de la langue actuelle
export const CurrentLanguageDisplay: React.FC<{
  className?: string
  showLabel?: boolean
}> = ({ className, showLabel = true }) => {
  const { locale: currentLocaleValue } = useLocale()
  const { t } = useTranslation()
  const currentLocale =
    SUPPORTED_LOCALES.find(l => l.code === currentLocaleValue) ||
    SUPPORTED_LOCALES[0]

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {showLabel && (
        <span className='text-sm text-muted-foreground'>
          {t('common.language')}:
        </span>
      )}
      <Badge variant='outline' className='gap-1'>
        <span>{currentLocale.flag}</span>
        <span>{currentLocale.nativeName}</span>
      </Badge>
    </div>
  )
}

// Hook pour obtenir les informations sur les langues supportées
export const useSupportedLocales = () => {
  const { locale: currentLocaleValue } = useLocale()

  return {
    supportedLocales: SUPPORTED_LOCALES,
    currentLocale:
      SUPPORTED_LOCALES.find(l => l.code === currentLocaleValue) ||
      SUPPORTED_LOCALES[0],
    getLocaleByCode: (code: string) =>
      SUPPORTED_LOCALES.find(l => l.code === code),
  }
}
