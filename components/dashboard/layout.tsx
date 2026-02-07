'use client'

import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Calendar,
  BarChart3,
  Settings,
  User,
  LogOut,
  Menu,
  X,
  Home,
  FileText,
  Sparkles,
  Globe,
  Lightbulb,
  Layout,
  Plus,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  DashboardLanguageProvider,
  useDashboardLanguage,
} from '@/hooks/useDashboardLanguage'
import { ThemeProvider } from '@/components/providers/theme-provider'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { LogoutConfirmation } from '@/components/ui/logout-confirmation'

interface SidebarLink {
  labelKey: string
  href: string
  icon: any
}

interface DashboardLayoutProps {
  children: React.ReactNode
}

function DashboardContent({ children }: DashboardLayoutProps) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false)
  const { currentLanguage, setCurrentLanguage, t } = useDashboardLanguage()

  const getNavigationLabel = (labelKey: string) => {
    switch (labelKey) {
      case 'dashboard':
        return 'Tableau de bord'
      case 'calendar':
        return 'Calendrier'
      case 'posts':
        return 'Publications'
      case 'aiSuggestions':
        return 'Suggestions IA'
      case 'ideaGenerator':
        return "Générateur d'idées"
      case 'templates':
        return 'Mes modèles'
      case 'analytics':
        return 'Analytics'
      case 'profile':
        return 'Profil'
      case 'settings':
        return t('settings')
      default:
        return labelKey
    }
  }

  const sidebarLinks: SidebarLink[] = [
    {
      labelKey: 'dashboard',
      href: '/dashboard',
      icon: Home,
    },
    {
      labelKey: 'calendar',
      href: '/dashboard/calendar',
      icon: Calendar,
    },
    {
      labelKey: 'posts',
      href: '/dashboard/posts',
      icon: FileText,
    },
    {
      labelKey: 'ideaGenerator',
      href: '/dashboard/ideas',
      icon: Lightbulb,
    },
    {
      labelKey: 'templates',
      href: '/dashboard/templates',
      icon: Layout,
    },
    {
      labelKey: 'aiSuggestions',
      href: '/dashboard/ai',
      icon: Sparkles,
    },
    {
      labelKey: 'analytics',
      href: '/dashboard/analytics',
      icon: BarChart3,
    },
    {
      labelKey: 'profile',
      href: '/dashboard/profile',
      icon: User,
    },
  ]

  const userProfileLinks = [
    {
      labelKey: 'settings',
      href: '/dashboard/settings',
      icon: Settings,
    },
  ]

  const handleSignOut = () => {
    setShowLogoutConfirmation(true)
  }

  const toggleLanguage = () => {
    setCurrentLanguage(currentLanguage === 'fr' ? 'en' : 'fr')
  }

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300'>
      {/* Mobile menu overlay */}
      {isSidebarOpen && (
        <div
          className='fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden'
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-56 bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className='flex flex-col h-full'>
          {/* Logo + Theme toggle */}
          <div className='flex items-center justify-between h-14 px-4 border-b border-gray-200 dark:border-gray-800'>
            <div className='flex items-center gap-2'>
              <div className='flex-shrink-0'>
                <h1 className='text-xl font-bold text-gray-900 dark:text-white'>
                  Publimatik
                </h1>
              </div>
              <ThemeToggle />
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className='lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
              aria-label='Close sidebar'
            >
              <X className='h-6 w-6' />
            </button>
          </div>

          {/* Navigation */}
          <nav className='flex-1 space-y-0.5 px-3 py-3'>
            {sidebarLinks.map(link => {
              const Icon = link.icon
              const isActive =
                pathname === link.href ||
                (link.href !== '/dashboard' && pathname.startsWith(link.href))
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'flex items-center px-3 py-2 text-xs font-medium rounded-md transition-colors',
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border-l-2 border-blue-500 dark:border-blue-400'
                      : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                  )}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <Icon className='h-4 w-4 mr-2' />
                  {getNavigationLabel(link.labelKey)}
                </Link>
              )
            })}
          </nav>

          {/* User section */}
          <div className='border-t px-4 py-3 border-gray-200 dark:border-gray-800'>
            <div className='flex items-center px-3 py-2'>
              <div className='flex-shrink-0'>
                <div className='h-8 w-8 rounded-full bg-blue-600 dark:bg-blue-700 flex items-center justify-center'>
                  <User className='h-4 w-4 text-white' />
                </div>
              </div>
              <div className='ml-3 flex-1 min-w-0'>
                <p className='text-sm font-medium text-gray-900 dark:text-white truncate'>
                  Super Administrateur
                </p>
                <p className='text-gray-500 dark:text-gray-400 truncate text-xs'>
                  admin@publimatik.com
                </p>
              </div>
            </div>

            {/* User menu items */}
            <div className='mt-3 space-y-1'>
              <Link
                href='/dashboard/profile'
                className='flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md'
              >
                <User className='h-4 w-4 mr-2' />
                Profil
              </Link>

              <div className='border-t border-gray-200 dark:border-gray-700 my-2'></div>

              <div className='px-3 py-2'>
                <p className='text-xs font-medium text-gray-500 dark:text-gray-400 mb-2'>
                  Ailmato:
                </p>
                <button
                  onClick={toggleLanguage}
                  className='w-full flex items-center px-2 py-1.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md'
                >
                  <Globe className='h-3.5 w-3.5 mr-2' />
                  {currentLanguage === 'fr' ? 'English' : 'Français'}
                </button>
              </div>

              <div className='px-3 py-2'>
                <button className='w-full flex items-center px-2 py-1.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md'>
                  <Plus className='h-3.5 w-3.5 mr-2' />
                  Importer
                </button>
              </div>

              <button
                onClick={handleSignOut}
                className='w-full flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md'
              >
                <LogOut className='h-4 w-4 mr-2' />
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className='lg:pl-56'>
        {/* Mobile header */}
        <div className='lg:hidden bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 px-4 py-2 sticky top-0 z-30'>
          <div className='flex items-center justify-between'>
            <button
              onClick={() => setIsSidebarOpen(true)}
              className='p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
              aria-label='Open sidebar'
            >
              <Menu className='h-6 w-6' />
            </button>
            <h1 className='text-lg font-semibold text-gray-900 dark:text-white'>
              Publimatik
            </h1>
            <div className='w-10' /> {/* Spacer for centering */}
          </div>
        </div>

        {/* Page content */}
        <main className='min-h-screen bg-white dark:bg-gray-950'>
          <div className='mx-auto px-4 pt-1'>{children}</div>
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      <LogoutConfirmation
        isOpen={showLogoutConfirmation}
        onClose={() => setShowLogoutConfirmation(false)}
        callbackUrl='/'
      />
    </div>
  )
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <ThemeProvider>
      <DashboardLanguageProvider>
        <DashboardContent>{children}</DashboardContent>
      </DashboardLanguageProvider>
    </ThemeProvider>
  )
}
