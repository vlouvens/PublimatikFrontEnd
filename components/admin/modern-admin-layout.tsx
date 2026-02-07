'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Settings,
  BarChart3,
  FileText,
  Shield,
  CreditCard,
  Bell,
  Search,
  ChevronLeft,
  ChevronRight,
  User,
  LogOut,
  Menu,
  Plus,
  Globe,
  Palette,
  Database,
  Layout,
  Navigation,
  Image,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const adminMenuItems = [
  {
    label: "Vue d'ensemble",
    href: '/admin',
    icon: LayoutDashboard,
    badge: null,
  },
  {
    label: 'Utilisateurs',
    href: '/admin/users',
    icon: Users,
    badge: null,
  },
  {
    label: 'Abonnements',
    href: '/admin/subscriptions',
    icon: CreditCard,
    badge: null,
  },
  {
    label: 'Contenus',
    href: '/admin/posts',
    icon: FileText,
    badge: null,
  },
  {
    label: 'Analytics',
    href: '/admin/analytics',
    icon: BarChart3,
    badge: null,
  },
  {
    label: 'Gestion Interface',
    href: '#',
    icon: Layout,
    badge: null,
    isSection: true,
  },
  {
    label: 'Site vitrine',
    href: '/admin/website',
    icon: Globe,
    badge: null,
  },
  {
    label: 'Navigation',
    href: '/admin/navigation',
    icon: Navigation,
    badge: null,
  },
  {
    label: 'Pages',
    href: '/admin/pages',
    icon: FileText,
    badge: null,
  },
  {
    label: 'Médias',
    href: '/admin/media',
    icon: Image,
    badge: null,
  },
  {
    label: 'Thèmes',
    href: '/admin/themes',
    icon: Palette,
    badge: null,
  },
  {
    label: 'Base de données',
    href: '/admin/database',
    icon: Database,
    badge: null,
  },
  {
    label: 'Sécurité',
    href: '/admin/security',
    icon: Shield,
    badge: '2',
  },
  {
    label: 'Paramètres',
    href: '/admin/settings',
    icon: Settings,
    badge: null,
  },
]

interface ModernAdminLayoutProps {
  children: React.ReactNode
  title?: string
  description?: string
}

export function ModernAdminLayout({
  children,
  title,
  description,
}: ModernAdminLayoutProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const pathname = usePathname()

  const notifications = [
    {
      id: 1,
      title: 'Nouvelle inscription',
      message: "Un nouvel utilisateur s'est inscrit",
      time: 'Il y a 5 minutes',
      unread: true,
    },
    {
      id: 2,
      title: 'Problème de sécurité',
      message: 'Tentative de connexion suspecte détectée',
      time: 'Il y a 1 heure',
      unread: true,
    },
  ]

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Sidebar Admin */}
      <div
        className={cn(
          'fixed left-0 top-0 bottom-0 bg-white border-r border-gray-200 transition-all duration-300 flex flex-col z-30',
          collapsed ? 'w-16' : 'w-64'
        )}
      >
        {/* Toggle Button */}
        <div className='p-4 border-b border-gray-200'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => setCollapsed(!collapsed)}
            className='w-full p-2 h-8 rounded-md hover:bg-gray-100'
          >
            {collapsed ? (
              <ChevronRight className='w-4 h-4' />
            ) : (
              <ChevronLeft className='w-4 h-4' />
            )}
          </Button>
        </div>

        {/* Navigation Menu */}
        <nav className='flex-1 p-4 space-y-2'>
          {adminMenuItems.map((item, index) => {
            if (item.isSection) {
              return (
                <div key={index} className='pt-4 pb-2'>
                  {!collapsed && (
                    <h4 className='text-xs font-semibold text-gray-500 uppercase tracking-wider px-3'>
                      {item.label}
                    </h4>
                  )}
                  {collapsed && <div className='h-px bg-gray-200 mx-2' />}
                </div>
              )
            }

            const isActive = pathname === item.href
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 group',
                  isActive
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900',
                  collapsed && 'justify-center px-2'
                )}
              >
                <Icon
                  className={cn(
                    'w-5 h-5 flex-shrink-0',
                    isActive
                      ? 'text-blue-600'
                      : 'text-gray-500 group-hover:text-gray-700'
                  )}
                />
                {!collapsed && (
                  <>
                    <span className='flex-1'>{item.label}</span>
                    {item.badge && (
                      <span className='bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full'>
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Admin User Section */}
        <div className='p-4 border-t border-gray-200'>
          <div
            className={cn(
              'flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors',
              collapsed && 'justify-center'
            )}
          >
            <div className='w-8 h-8 bg-red-600 rounded-full flex items-center justify-center'>
              <Shield className='w-4 h-4 text-white' />
            </div>
            {!collapsed && (
              <div>
                <p className='text-sm font-medium text-gray-900'>Admin Panel</p>
                <p className='text-xs text-gray-500'>Mode administrateur</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div
        className={cn(
          'transition-all duration-300',
          collapsed ? 'ml-16' : 'ml-64'
        )}
      >
        {/* Header Section */}
        {(title || description) && (
          <div className='bg-white border-b border-gray-200 px-6 py-6'>
            <div className='flex items-center justify-between'>
              <div>
                {title && (
                  <h1 className='text-2xl font-bold text-gray-900 mb-2'>
                    {title}
                  </h1>
                )}
                {description && <p className='text-gray-600'>{description}</p>}
              </div>

              {/* Admin Actions */}
              <div className='flex items-center gap-4'>
                <Button variant='outline' size='sm' className='gap-2'>
                  <BarChart3 className='w-4 h-4' />
                  Rapport
                </Button>
                <Button size='sm' className='gap-2'>
                  <Plus className='w-4 h-4' />
                  Nouvelle action
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className='p-6'>{children}</main>
      </div>
    </div>
  )
}
