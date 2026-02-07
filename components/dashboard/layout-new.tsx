'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { ModernSidebar } from './modern-sidebar'
import { ModernHeader } from './modern-header'
import { SidebarProvider, useSidebar } from '@/hooks/useSidebar'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DashboardLayoutProps {
  children: React.ReactNode
}

function DashboardLayoutContent({ children }: DashboardLayoutProps) {
  const { collapsed, sidebarOpen, setSidebarOpen } = useSidebar()
  const pathname = usePathname()

  return (
    <div className='h-screen flex overflow-hidden bg-gray-50'>
      {/* Sidebar pour mobile */}
      <div
        className={cn(
          'fixed inset-0 flex z-40 md:hidden',
          sidebarOpen ? 'block' : 'hidden'
        )}
      >
        <div
          className='fixed inset-0 bg-gray-600 bg-opacity-75'
          onClick={() => setSidebarOpen(false)}
        />
        <div className='relative flex-1 flex flex-col max-w-xs w-full bg-white'>
          <div className='absolute top-0 right-0 -mr-12 pt-2'>
            <button
              type='button'
              className='ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white'
              onClick={() => setSidebarOpen(false)}
              aria-label='Fermer le menu'
            >
              <X className='h-6 w-6 text-white' />
            </button>
          </div>
          <ModernSidebar />
        </div>
      </div>

      {/* Sidebar pour desktop */}
      <div className='hidden md:flex md:flex-shrink-0'>
        <div
          className={cn(
            'flex flex-col transition-all duration-300',
            collapsed ? 'w-16' : 'w-64'
          )}
        >
          <ModernSidebar />
        </div>
      </div>

      {/* Contenu principal */}
      <div className='flex flex-col flex-1 overflow-hidden'>
        {/* Header mobile */}
        <div className='md:hidden'>
          <div className='bg-white px-4 py-3 border-b border-gray-200'>
            <div className='flex items-center justify-between'>
              <button
                type='button'
                className='h-8 w-8 inline-flex items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500'
                onClick={() => setSidebarOpen(true)}
                aria-label='Ouvrir le menu'
              >
                <Menu className='h-5 w-5' />
              </button>
              <h1 className='text-lg font-bold'>
                <span className='text-blue-900'>Publi</span>
                <span className='text-black'>matik</span>
              </h1>
              <div className='w-8' />
            </div>
          </div>
        </div>

        {/* Header desktop */}
        <div className='hidden md:block'>
          <ModernHeader />
        </div>

        {/* Contenu */}
        <main className='flex-1 relative overflow-y-auto focus:outline-none'>
          <div className='min-h-screen bg-gray-50/50'>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export function DashboardLayoutNew({ children }: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </SidebarProvider>
  )
}
