'use client'

import React from 'react'
import { cn } from '@/lib/utils'

interface PageWrapperProps {
  children: React.ReactNode
  title?: string
  subtitle?: string
  headerActions?: React.ReactNode
  className?: string
  fullWidth?: boolean
  noPadding?: boolean
}

export function PageWrapper({
  children,
  title,
  subtitle,
  headerActions,
  className,
  fullWidth = false,
  noPadding = false,
}: PageWrapperProps) {
  return (
    <div
      className={cn(
        'min-h-screen bg-gray-50/30',
        !noPadding && 'py-6',
        !fullWidth && 'container mx-auto px-6',
        fullWidth && 'w-full',
        className
      )}
    >
      {/* Header Section si fourni */}
      {(title || headerActions) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          {title && (
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
              {subtitle && <p className="text-gray-500 mt-1">{subtitle}</p>}
            </div>
          )}
          {headerActions && (
            <div className="flex items-center gap-3">{headerActions}</div>
          )}
        </div>
      )}

      {/* Contenu Principal */}
      <div className="space-y-6">{children}</div>
    </div>
  )
}

export default PageWrapper
