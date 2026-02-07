'use client'
import { useTheme } from '@/components/providers/theme-provider'
import { Sun, Moon } from 'lucide-react'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  return (
    <button
      aria-label={
        theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'
      }
      className='rounded-full p-2 bg-gray-100 dark:bg-gray-800 hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors shadow'
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    >
      {theme === 'dark' ? (
        <Sun className='h-5 w-5 text-yellow-400' />
      ) : (
        <Moon className='h-5 w-5 text-blue-600' />
      )}
    </button>
  )
}
