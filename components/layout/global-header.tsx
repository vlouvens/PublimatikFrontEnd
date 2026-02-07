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
  Menu,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { signOut } from 'next-auth/react'

interface GlobalHeaderProps {
  showSidebarToggle?: boolean
  onSidebarToggle?: () => void
}

export function GlobalHeader({
  showSidebarToggle = false,
  onSidebarToggle,
}: GlobalHeaderProps) {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const pathname = usePathname()

  const notifications = [
    {
      id: 1,
      title: 'Nouveau commentaire',
      message: 'Votre post LinkedIn a reçu un commentaire',
      time: 'Il y a 2 minutes',
      unread: true,
    },
    {
      id: 2,
      title: 'Post publié avec succès',
      message: 'Votre contenu sur Facebook a été publié',
      time: 'Il y a 15 minutes',
      unread: true,
    },
    {
      id: 3,
      title: 'Objectif atteint',
      message: 'Vous avez atteint 1000 vues ce mois-ci',
      time: 'Il y a 1 heure',
      unread: false,
    },
  ]

  const isAuthPage =
    pathname?.includes('/login') || pathname?.includes('/register')
  const isDashboardPage = pathname?.includes('/dashboard')
  const isAdminPage = pathname?.includes('/admin')

  if (isAuthPage) {
    return null // Ne pas afficher le header sur les pages d'authentification
  }

  const handleSignOut = () => {
    // Passer par la page locale /logout pour déclencher la révocation backend + cleanup
    window.location.href = '/logout'
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 bg-white border-b border-gray-200 px-6 py-4 z-50 ${isDashboardPage ? 'lg:pl-70' : ''}`}
    >
      <div className='flex items-center justify-between'>
        {/* Left Section */}
        <div className='flex items-center gap-4'>
          {/* Sidebar Toggle (mobile/dashboard) */}
          {showSidebarToggle && (
            <Button
              variant='ghost'
              size='sm'
              onClick={onSidebarToggle}
              className='lg:hidden'
            >
              <Menu className='w-5 h-5' />
            </Button>
          )}

          {/* Logo */}
          <Link href='/' className='flex items-center gap-2'>
            <div className='w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center'>
              <span className='text-white font-bold text-sm'>P</span>
            </div>
            <span className='font-bold text-xl text-gray-900 hidden sm:block'>
              Publimatik
            </span>
          </Link>

          {/* Search Bar (only on dashboard) */}
          {isDashboardPage && (
            <div className='flex-1 max-w-md ml-8'>
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4' />
                <input
                  type='text'
                  placeholder='Rechercher...'
                  className='w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Section - Actions */}
        <div className='flex items-center gap-4'>
          {/* Dashboard Actions */}
          {isDashboardPage && (
            <>
              {/* CTA Principal */}
              <Button className='bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105 shadow-lg hidden sm:flex'>
                <Plus className='w-4 h-4 mr-2' />
                Créer un post
              </Button>

              {/* CTA Secondaire */}
              <Button
                variant='outline'
                className='border-blue-200 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-xl font-medium transition-all duration-200 hover:scale-105 hidden md:flex'
              >
                <Sparkles className='w-4 h-4 mr-2' />
                Suggestions IA
              </Button>
            </>
          )}

          {/* Non-dashboard Actions */}
          {!isDashboardPage && (
            <div className='flex items-center gap-3'>
              <Link href='/login'>
                <Button variant='outline' size='sm'>
                  Se connecter
                </Button>
              </Link>
              <Link href='/register'>
                <Button size='sm'>S'inscrire</Button>
              </Link>
            </div>
          )}

          {/* Notifications (dashboard only) */}
          {isDashboardPage && (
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
                              notification.unread
                                ? 'bg-blue-500'
                                : 'bg-gray-300'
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
          )}

          {/* Profile Avatar (dashboard only) */}
          {isDashboardPage && (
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
                    Jimmy SINOUS
                  </p>
                  <p className='text-xs text-gray-500'>Admin</p>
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
                          Jimmy SINOUS
                        </h3>
                        <p className='text-sm text-gray-600'>
                          jimmy@publimatik.com
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className='p-2'>
                    <Link href='/dashboard/profile'>
                      <button className='w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-50 rounded-lg transition-colors'>
                        <User className='w-4 h-4 text-gray-600' />
                        <span className='text-sm text-gray-900'>
                          Mon profil
                        </span>
                      </button>
                    </Link>
                    <Link href='/dashboard/settings'>
                      <button className='w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-gray-50 rounded-lg transition-colors'>
                        <Settings className='w-4 h-4 text-gray-600' />
                        <span className='text-sm text-gray-900'>
                          Paramètres
                        </span>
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
          )}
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
