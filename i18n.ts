// Configuration simple pour next-intl
export const locales = ['en', 'fr'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'en'

// Messages pour chaque langue
export const getMessages = async (locale: Locale) => {
  try {
    return (await import(`./messages/${locale}.json`)).default
  } catch (error) {
    return (await import(`./messages/${defaultLocale}.json`)).default
  }
}
