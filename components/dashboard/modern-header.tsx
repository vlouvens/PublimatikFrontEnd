'use client'

import { Button } from '@/components/ui/button'
import {
  Plus,
  Sparkles,
  Bell,
  Search,
  User,
  Settings,
  LogOut,
} from 'lucide-react'
import { useSidebar } from '@/hooks/useSidebar'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { SimpleLanguageSwitcher } from '@/components/dashboard/simple-language-switcher'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { GlobalLanguageSwitcher } from '@/components/ui/global-language-switcher'
import { authService } from '@/services/authService'
import { toast } from '@/hooks/use-toast'

export function ModernHeader() {
  const { collapsed } = useSidebar()
  const { t } = useGlobalLocale()
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(
    null
  )

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await authService.getProfile()
        setUser({
          name:
            res.data.name ||
            `${res.data.firstName || ''} ${res.data.lastName || ''}`.trim(),
          email: res.data.email,
        })
      } catch {
        setUser(null)
      }
    }
    fetchProfile()
  }, [])

  const handleSignOut = async () => {
    try {
      await authService.logout()
      if (typeof window !== 'undefined') {
        document.cookie.split(';').forEach(c => {
          document.cookie = c
            .replace(/^ +/, '')
            .replace(/=.*/, '=;expires=' + new Date().toUTCString() + ';path=/')
        })
        localStorage.clear()
        sessionStorage.clear()
      }
      toast({
        title: 'Déconnexion',
        description: 'Vous avez été déconnecté avec succès.',
      })
      window.location.href = '/'
    } catch {
      toast({
        title: 'Erreur',
        description: 'La déconnexion a échoué.',
        variant: 'destructive',
      })
    }
  }

  const notifications = [
    {
      id: 1,
      title: t('notifications.new_comment'),
      message: t('notifications.linkedin_comment'),
      time: t('common.time_ago.minutes', '2'),
      unread: true,
    },
    {
      id: 2,
      unread: true,
    },
    {
      id: 3,
      title: t('notifications.goal_reached'),
      message: t('notifications.views_milestone'),
      time: t('common.time_ago.hours', '1'),
      unread: false,
    },
  ]

  // (supprimé, remplacé par la version robuste ci-dessus)

  return (
    <header
      className={cn(
        'sticky top-0 bg-white border-b border-gray-200 px-6 py-2 z-50 transition-all duration-300 shadow-sm',
        'w-full' // Full width pour sticky positioning
      )}
    >
      <div className='flex items-center justify-between'>
        {/* Search Bar - Centrée */}
        <div className='flex-1 max-w-md mx-auto lg:mx-8'>
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4' />
            <input
              type='text'
              placeholder='Rechercher...'
              className='w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
            />
          </div>
        </div>

        {/* Right Section - Actions */}
        <div className='flex items-center gap-4'>
          {/* CTA Principal */}
          <Button className='bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105 shadow-lg'>
            <Plus className='w-4 h-4 mr-2' />
            {t('posts.create.button')}
          </Button>

          {/* CTA Secondaire */}
          <Button
            variant='outline'
            className='border-blue-200 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105'
          >
            <Sparkles className='w-4 h-4 mr-2' />
            {t('ai.suggestions.button')}
          </Button>

          {/* Language Switcher */}
          <div className='flex items-center gap-2'>
            <GlobalLanguageSwitcher variant="ghost" size="sm" />
          </div>

          {/* Notifications */}
          <div className='relative'>
            <Button
              variant='ghost'
              size='sm'
              className='relative p-2 rounded-xl hover:bg-gray-100'
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            >
              <Bell className='w-5 h-5 text-gray-600' />
              <span className='absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center'>
                3
              </span>
            </Button>

            {/* Dropdown Notifications */}
            {isNotificationsOpen && (
              <div className='absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50'>
                <div className='p-4 border-b border-gray-100'>
                  <div className='flex items-center justify-between'>
                    <h3 className='font-semibold text-gray-900'>
                      Notifications
                    </h3>
                    <Button
                      variant='ghost'
                      size='sm'
                      className='text-blue-600 hover:bg-blue-50'
                    >
                      Tout marquer comme lu
                    </Button>
                  </div>
                </div>
                <div className='max-h-80 overflow-y-auto'>
                  {notifications.map(notification => (
                    <div
                      key={notification.id}
                      className={`p-4 hover:bg-gray-50 border-b border-gray-100 cursor-pointer ${
                        notification.unread ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className='flex items-start gap-3'>
                        <div
                          className={`w-2 h-2 rounded-full mt-2 ${
                            notification.unread ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                        />
                        <div className='flex-1'>
                          <h4 className='text-sm font-medium text-gray-900 mb-1'>
                            {notification.title}
                          </h4>
                          <p className='text-sm text-gray-600 mb-1'>
                            {notification.message}
                          </p>
                          <p className='text-xs text-gray-400'>
                            {notification.time}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className='p-4 bg-gray-50'>
                  <Button variant='outline' className='w-full justify-center'>
                    Voir toutes les notifications
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Avatar */}
          <div className='relative'>
            <div
              className='flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-xl transition-colors'
              onClick={() => setIsProfileOpen(!isProfileOpen)}
            >
              <div className='w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center'>
                <User className='w-4 h-4 text-white' />
              </div>
              <div className='hidden md:block'>
                <p className='text-sm font-medium text-gray-900'>
                  {user?.name || 'Utilisateur'}
                </p>
                <p className='text-xs text-gray-500'>{user?.email || ''}</p>
              </div>
            </div>

            {/* Dropdown Profile */}
            {isProfileOpen && (
              <div className='absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50'>
                <div className='p-4 border-b border-gray-100'>
                  <div className='flex items-center gap-3'>
                    <div className='w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center'>
                      <User className='w-6 h-6 text-white' />
                    </div>
                    <div>
                      <h3 className='font-semibold text-gray-900'>
                        {user?.name || 'Utilisateur'}
                      </h3>
                      <p className='text-sm text-gray-600'>
                        {user?.email || ''}
                      </p>
                    </div>
                  </div>
                </div>
                <div className='p-2'>
                  <Link href='/dashboard/profile'>
                    <button className='w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-50 rounded-lg transition-colors'>
                      <User className='w-4 h-4 text-gray-600' />
                      <span className='text-sm text-gray-900'>Mon profil</span>
                    </button>
                  </Link>
                  <Link href='/dashboard/settings'>
                    <button className='w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-50 rounded-lg transition-colors'>
                      <Settings className='w-4 h-4 text-gray-600' />
                      <span className='text-sm text-gray-900'>Paramètres</span>
                    </button>
                  </Link>
                  <div className='border-t border-gray-100 my-2' />
                  <button
                    className='w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-red-50 rounded-lg transition-colors text-red-600'
                    onClick={handleSignOut}
                  >
                    <LogOut className='h-4 w-4' />
                    <span className='text-sm'>Se déconnecter</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Click outside to close dropdowns */}
      {(isNotificationsOpen || isProfileOpen) && (
        <div
          className='fixed inset-0 z-40'
          onClick={() => {
            setIsNotificationsOpen(false)
            setIsProfileOpen(false)
          }}
        />
      )}
    </header>
  )
}
