'use client'

import { Suspense, memo } from 'react'
import { ModernDashboard } from './modern-dashboard-fixed'
import DashboardContent from './dashboard-content-optimized'
import { ChartErrorBoundary } from './chart-error-boundary'

// Composant de chargement
const DashboardSkeleton = memo(function DashboardSkeleton() {
  return (
    <div className='p-4 lg:p-6 space-y-6'>
      <div className='animate-pulse'>
        {/* Header skeleton */}
        <div className='h-20 bg-gray-200 rounded-lg mb-6'></div>

        {/* Cards skeleton */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6'>
          {[...Array(4)].map((_, i) => (
            <div key={i} className='h-32 bg-gray-200 rounded-lg'></div>
          ))}
        </div>

        {/* Charts skeleton */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
          {[...Array(2)].map((_, i) => (
            <div key={i} className='h-64 bg-gray-200 rounded-lg'></div>
          ))}
        </div>
      </div>
    </div>
  )
})

interface DashboardWrapperProps {
  variant?: 'modern' | 'classic'
}

export const DashboardWrapper = memo(function DashboardWrapper({
  variant = 'modern',
}: DashboardWrapperProps) {
  const DashboardComponent =
    variant === 'modern' ? ModernDashboard : DashboardContent

  return (
    <ChartErrorBoundary>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardComponent />
      </Suspense>
    </ChartErrorBoundary>
  )
})
