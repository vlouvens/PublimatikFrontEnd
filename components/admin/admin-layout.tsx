'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Users,
  CreditCard,
  Settings,
  BarChart3,
  FileText,
  Shield,
  Menu,
  X,
  Globe,
} from 'lucide-react'

interface AdminLayoutProps {
  children: React.ReactNode
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [locale, setLocale] = useState('fr')

  useEffect(() => {
    if (status === 'loading') return

    if (!session?.user) {
      router.push('/login')
      return
    }

    // Vérifier les permissions admin
    const userRole = (session.user as any)?.role
    if (!userRole || !['ADMIN', 'SUPER_ADMIN'].includes(userRole)) {
      router.push('/dashboard')
      return
    }
  }, [session, status, router])

  const translations = {
    fr: {
      dashboard: 'Tableau de Bord Admin',
      overview: "Vue d'ensemble",
      users: 'Utilisateurs',
      plans: 'Plans',
      posts: 'Publications',
      settings: 'Paramètres',
      auditLogs: "Logs d'Audit",
      superAdmin: 'Super Admin',
      language: 'Langue',
    },
    en: {
      dashboard: 'Admin Dashboard',
      overview: 'Overview',
      users: 'Users',
      plans: 'Plans',
      posts: 'Posts',
      settings: 'Settings',
      auditLogs: 'Audit Logs',
      superAdmin: 'Super Admin',
      language: 'Language',
    },
  }

  const t = translations[locale as keyof typeof translations]
  const isSuperAdmin = (session?.user as any)?.role === 'SUPER_ADMIN'

  const navigation = [
    {
      name: t.overview,
      href: '/admin',
      icon: BarChart3,
      current: false,
    },
    {
      name: t.users,
      href: '/admin/users',
      icon: Users,
      current: false,
    },
    {
      name: t.plans,
      href: '/admin/plans',
      icon: CreditCard,
      current: false,
    },
    {
      name: t.posts,
      href: '/admin/posts',
      icon: FileText,
      current: false,
    },
    ...(isSuperAdmin
      ? [
          {
            name: t.settings,
            href: '/admin/settings',
            icon: Settings,
            current: false,
          },
          {
            name: t.auditLogs,
            href: '/admin/audit-logs',
            icon: Shield,
            current: false,
          },
        ]
      : []),
  ]

  if (status === 'loading') {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600'></div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Sidebar mobile */}
      <div
        className={`fixed inset-0 z-40 lg:hidden ${sidebarOpen ? '' : 'hidden'}`}
      >
        <div
          className='fixed inset-0 bg-gray-600 bg-opacity-75'
          onClick={() => setSidebarOpen(false)}
        />
        <div className='fixed inset-y-0 left-0 flex w-64 flex-col bg-white'>
          <div className='flex h-16 items-center justify-between px-4'>
            <h1 className='text-xl font-bold text-gray-900'>{t.dashboard}</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className='text-gray-500 hover:text-gray-700'
              title='Fermer le menu'
            >
              <X className='h-6 w-6' />
            </button>
          </div>
          <nav className='flex-1 space-y-1 px-2 py-4'>
            {navigation.map(item => (
              <Link
                key={item.name}
                href={item.href}
                className='group flex items-center px-2 py-2 text-sm font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className='mr-3 h-5 w-5' />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Sidebar desktop */}
      <div className='hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col'>
        <div className='flex flex-col flex-grow bg-white border-r border-gray-200'>
          <div className='flex h-16 items-center justify-between px-4'>
            <h1 className='text-xl font-bold text-gray-900'>{t.dashboard}</h1>
            <div className='flex items-center space-x-2'>
              <button
                onClick={() => setLocale(locale === 'fr' ? 'en' : 'fr')}
                className='p-2 text-gray-500 hover:text-gray-700'
                title={t.language}
              >
                <Globe className='h-5 w-5' />
              </button>
              {isSuperAdmin && (
                <div className='px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full'>
                  {t.superAdmin}
                </div>
              )}
            </div>
          </div>
          <nav className='flex-1 space-y-1 px-2 py-4'>
            {navigation.map(item => (
              <Link
                key={item.name}
                href={item.href}
                className='group flex items-center px-2 py-2 text-sm font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              >
                <item.icon className='mr-3 h-5 w-5' />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Header mobile */}
      <div className='lg:hidden'>
        <div className='flex h-16 items-center justify-between bg-white border-b border-gray-200 px-4'>
          <button
            onClick={() => setSidebarOpen(true)}
            className='text-gray-500 hover:text-gray-700'
            title='Ouvrir le menu'
          >
            <Menu className='h-6 w-6' />
          </button>
          <h1 className='text-lg font-semibold text-gray-900'>{t.dashboard}</h1>
          <div className='flex items-center space-x-2'>
            <button
              onClick={() => setLocale(locale === 'fr' ? 'en' : 'fr')}
              className='p-2 text-gray-500 hover:text-gray-700'
              title={t.language}
            >
              <Globe className='h-5 w-5' />
            </button>
            {isSuperAdmin && (
              <div className='px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full'>
                SA
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className='lg:pl-64'>
        <main className='py-6'>
          <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
