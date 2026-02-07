'use client'

import { useState, useRef, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSidebar } from '@/hooks/useSidebar'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import {
  Home,
  Calendar,
  FileText,
  Lightbulb,
  Layout as LayoutIcon,
  Sparkles,
  BarChart3,
  User,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  PenTool,
  Bookmark,
  TrendingUp,
  Palette,
  Camera,
  MessageSquare,
  Share2,
  Target,
  Clock,
  Star,
  Zap,
  Brain,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SidebarUserFooter } from './sidebar-user-footer'
import { cn } from '@/lib/utils'

interface SidebarItem {
  icon: any
  label: string
  href: string
  badge?: string
  isSection?: boolean
}

export function ModernSidebar() {
  const { data: session } = useSession()
  const { collapsed, setCollapsed } = useSidebar()
  const pathname = usePathname()
  const { t } = useGlobalLocale()
  const [showScrollIndicator, setShowScrollIndicator] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  // Fonction pour vérifier si le contenu dépasse
  const checkScrollable = () => {
    if (navRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = navRef.current
      const isScrollable = scrollHeight > clientHeight
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 5 // 5px de marge
      setShowScrollIndicator(isScrollable && !isAtBottom)
    }
  }

  useEffect(() => {
    checkScrollable()
    window.addEventListener('resize', checkScrollable)
    return () => window.removeEventListener('resize', checkScrollable)
  }, [collapsed])

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' })
  }

  // Menu items avec traductions
  const menuItems: SidebarItem[] = [
    // Section principale
    { icon: Home, label: t('navigation.dashboard'), href: '/dashboard' },

    // Création de contenu
    { label: t('navigation.contentCreation', 'Création de contenu'), href: '#', icon: PenTool, isSection: true },
    { icon: FileText, label: t('navigation.posts'), href: '/dashboard/posts' },
    { icon: Lightbulb, label: t('navigation.ideas'), href: '/dashboard/ideas' },
    { icon: LayoutIcon, label: t('navigation.templates'), href: '/dashboard/templates' },
    {
      icon: Sparkles,
      label: t('navigation.ai'),
      href: '/dashboard/ai',
      badge: 'NEW',
    },
    {
      icon: Brain,
      label: t('ai.assistant.title'),
      href: '/dashboard/ai-assistant',
      badge: 'BETA',
    },

    // Planification
    { label: t('navigation.scheduling', 'Planification'), href: '#', icon: Calendar, isSection: true },
    { icon: Calendar, label: t('navigation.calendar'), href: '/dashboard/calendar' },
    { icon: Clock, label: t('navigation.schedule'), href: '/dashboard/schedule' },
    { icon: Target, label: t('navigation.campaigns'), href: '/dashboard/campaigns' },

    // Analytics et performance
    { label: t('navigation.analytics'), href: '#', icon: BarChart3, isSection: true },
    { icon: BarChart3, label: t('navigation.analytics'), href: '/dashboard/analytics' },
    { icon: TrendingUp, label: t('navigation.performance'), href: '/dashboard/performance' },
    { icon: Share2, label: t('navigation.engagement'), href: '/dashboard/engagement' },

    // Ressources
    { label: t('navigation.resources', 'Ressources'), href: '#', icon: Bookmark, isSection: true },
    { icon: Camera, label: t('navigation.media'), href: '/dashboard/media' },
    { icon: Bookmark, label: t('navigation.bookmarks'), href: '/dashboard/bookmarks' },
    { icon: Star, label: t('navigation.inspiration'), href: '/dashboard/inspiration' },

    // Paramètres
    { label: t('navigation.account', 'Compte'), href: '#', icon: User, isSection: true },
    { icon: User, label: t('navigation.profile'), href: '/dashboard/profile' },
    { icon: Settings, label: t('navigation.settings'), href: '/dashboard/settings' },
    { icon: Zap, label: t('navigation.subscription'), href: '/subscription' },
  ]

  return (
    <div
      className={cn(
        'fixed left-0 top-0 bottom-0 bg-white border-r border-gray-200 transition-all duration-300 flex flex-col z-30',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Header Section */}
      <div className='p-4 border-b border-gray-200'>
        <div className='flex items-center justify-between'>
          {/* Logo */}
          {!collapsed && (
            <div className='flex-1'>
              <h1 className='text-xl font-bold'>
                <span className='text-blue-900'>Publi</span>
                <span className='text-black'>matik</span>
              </h1>
            </div>
          )}

          {/* Toggle Button */}
          <Button
            variant='ghost'
            size='sm'
            onClick={() => setCollapsed(!collapsed)}
            className='p-1.5 h-8 w-8 rounded-md hover:bg-gray-100 flex-shrink-0'
          >
            {collapsed ? (
              <ChevronRight className='w-4 h-4' />
            ) : (
              <ChevronLeft className='w-4 h-4' />
            )}
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <nav
        ref={navRef}
        className='flex-1 px-4 py-6 space-y-2 overflow-y-auto sidebar-scroll pb-4 relative'
        onScroll={checkScrollable}
      >
        {menuItems.map((item, index) => {
          // Section headers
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

          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <div key={item.href} className='relative group'>
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-blue-50 text-blue-700 shadow-sm'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900',
                  collapsed && 'justify-center px-2'
                )}
              >
                <Icon
                  className={cn(
                    'w-5 h-5 transition-colors',
                    isActive
                      ? 'text-blue-600'
                      : 'text-gray-500 group-hover:text-gray-700'
                  )}
                />
                {!collapsed && (
                  <div className='flex items-center justify-between flex-1'>
                    <span>{item.label}</span>
                    {item.badge && (
                      <span
                        className={cn(
                          'text-xs px-2 py-0.5 rounded-full font-semibold',
                          item.badge === 'NEW'
                            ? 'bg-emerald-100 text-emerald-700'
                            : item.badge === 'BETA'
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-blue-100 text-blue-700'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </Link>

              {/* Tooltip pour mode réduit */}
              {collapsed && (
                <div className='absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50'>
                  {item.label}
                  {item.badge && (
                    <span className='ml-1 text-yellow-300 font-semibold'>
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </div>
          )
        })}

        {/* Indicateur de scroll */}
        {showScrollIndicator && (
          <div
            className={cn(
              'absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white to-transparent flex items-end justify-center pb-1 pointer-events-none',
              collapsed && 'hidden'
            )}
          >
            <div className='w-1 h-1 bg-gray-400 rounded-full animate-pulse scroll-indicator-dot-1'></div>
            <div className='w-1 h-1 bg-gray-400 rounded-full animate-pulse mx-1 scroll-indicator-dot-2'></div>
            <div className='w-1 h-1 bg-gray-400 rounded-full animate-pulse scroll-indicator-dot-3'></div>
          </div>
        )}
      </nav>

      {/* Footer - Profil Utilisateur */}
      <SidebarUserFooter collapsed={collapsed} />
    </div>
  )
}
