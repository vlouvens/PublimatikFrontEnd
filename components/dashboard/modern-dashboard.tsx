'use client'

import { memo } from 'react'
import Link from 'next/link'
import { KPICards } from './kpi-cards'
import {
  EngagementChart,
  SocialNetworksPieChart,
  CategoriesBarChart,
} from './charts'
import { ActivityFeed, ContentCalendar } from './widgets'
import { ChartErrorBoundary } from './chart-error-boundary'

const QuickActions = memo(function QuickActions() {
  return (
    <div className='flex items-center gap-3'>
      <Link
        href='/dashboard/profile'
        className='flex items-center gap-2 px-4 py-2 bg-white text-blue-700 font-medium rounded-lg hover:bg-blue-50 transition-colors shadow-sm cursor-pointer'
      >
        👤 Mon Profil
      </Link>
      <Link
        href='/dashboard/settings'
        className='flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm cursor-pointer'
      >
        ⚙️ Paramètres
      </Link>
    </div>
  )
})

const WelcomeBanner = memo(function WelcomeBanner() {
  return (
    <div className='mb-6'>
      <div className='flex items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200'>
        <div>
          <h2 className='text-lg font-semibold text-gray-900 mb-1'>
            Bienvenue sur votre dashboard 👋
          </h2>
          <p className='text-gray-600 text-sm'>
            Gérez votre compte et personnalisez vos paramètres
          </p>
        </div>
        <QuickActions />
      </div>
    </div>
  )
})

const OverviewSection = memo(function OverviewSection() {
  return (
    <div className='mb-8'>
      <div className='mb-6'>
        <h1 className='text-2xl font-bold text-gray-900 mb-2'>
          Vue d'ensemble
        </h1>
        <p className='text-gray-600'>
          Découvrez les performances de vos contenus et l'engagement de votre
          audience
        </p>
      </div>
      <KPICards />
    </div>
  )
})

const ChartsSection = memo(function ChartsSection() {
  return (
    <div className='mb-8'>
      <ChartErrorBoundary>
        <div className='grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6'>
          <EngagementChart />
          <SocialNetworksPieChart />
        </div>
      </ChartErrorBoundary>
      <ChartErrorBoundary>
        <div className='grid grid-cols-1 xl:grid-cols-3 gap-6'>
          <CategoriesBarChart />
          <div className='grid grid-cols-1 gap-6'>
            <ActivityFeed />
          </div>
        </div>
      </ChartErrorBoundary>
    </div>
  )
})

export const ModernDashboard = memo(function ModernDashboard() {
  return (
    <div className='p-4 lg:p-6'>
      <WelcomeBanner />
      <OverviewSection />
      <ChartsSection />

      {/* Widgets Section */}
      <div className='grid grid-cols-1 xl:grid-cols-2 gap-6'>
        <ContentCalendar />
        <div className='space-y-6'>
          {/* Insights Widget */}
          <div className='bg-white p-6 rounded-xl border border-gray-200 shadow-sm'>
            <h3 className='text-lg font-semibold text-gray-900 mb-4'>
              💡 Insights IA
            </h3>
            <div className='space-y-3'>
              <div className='p-3 bg-blue-50 rounded-lg'>
                <p className='text-sm text-blue-800'>
                  Vos posts LinkedIn génèrent 40% plus d'engagement que la
                  moyenne
                </p>
              </div>
              <div className='p-3 bg-green-50 rounded-lg'>
                <p className='text-sm text-green-800'>
                  Le meilleur moment pour poster : Mardi à 14h30
                </p>
              </div>
              <div className='p-3 bg-purple-50 rounded-lg'>
                <p className='text-sm text-purple-800'>
                  Vos contenus "Conseils" performent 2x mieux
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className='bg-white p-6 rounded-xl border border-gray-200 shadow-sm'>
            <h3 className='text-lg font-semibold text-gray-900 mb-4'>
              🚀 Actions rapides
            </h3>
            <div className='grid grid-cols-2 gap-3 mb-4'>
              <Link
                href='/dashboard/posts/create'
                className='p-4 text-center bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg hover:from-blue-100 hover:to-blue-200 transition-all cursor-pointer'
              >
                <div className='text-2xl mb-2'>📝</div>
                <div className='text-sm font-medium'>Nouveau post</div>
              </Link>
              <Link
                href='/dashboard/calendar'
                className='p-4 text-center bg-gradient-to-r from-green-50 to-green-100 rounded-lg hover:from-green-100 hover:to-green-200 transition-all cursor-pointer'
              >
                <div className='text-2xl mb-2'>📅</div>
                <div className='text-sm font-medium'>Programmer</div>
              </Link>
              <Link
                href='/dashboard/analytics'
                className='p-4 text-center bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg hover:from-purple-100 hover:to-purple-200 transition-all cursor-pointer'
              >
                <div className='text-2xl mb-2'>�</div>
                <div className='text-sm font-medium'>Analytics</div>
              </Link>
              <Link
                href='/dashboard/settings'
                className='p-4 text-center bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg hover:from-orange-100 hover:to-orange-200 transition-all cursor-pointer'
              >
                <div className='text-2xl mb-2'>⚙️</div>
                <div className='text-sm font-medium'>Paramètres</div>
              </Link>
            </div>

            {/* Liens Profil et Paramètres */}
            <div className='grid grid-cols-2 gap-3 pt-4 border-t border-gray-200'>
              <Link
                href='/dashboard/profile'
                className='w-full p-3 text-center bg-gradient-to-r from-indigo-50 to-indigo-100 rounded-lg hover:from-indigo-100 hover:to-indigo-200 transition-all cursor-pointer'
              >
                <div className='text-lg mb-1'>👤</div>
                <div className='text-sm font-medium'>Mon Profil</div>
              </Link>
              <Link
                href='/dashboard/settings'
                className='w-full p-3 text-center bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg hover:from-gray-100 hover:to-gray-200 transition-all cursor-pointer'
              >
                <div className='text-lg mb-1'>⚙️</div>
                <div className='text-sm font-medium'>Paramètres</div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})
