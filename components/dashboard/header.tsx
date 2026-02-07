'use client'

import { ReactNode } from 'react'

interface DashboardHeaderProps {
  title: string
  subtitle?: string
  children?: ReactNode
}

export function DashboardHeader({
  title,
  subtitle,
  children,
}: DashboardHeaderProps) {
  return (
    <div className='flex items-center justify-between'>
      <div>
        <h1 className='text-2xl font-bold text-gray-900'>{title}</h1>
        {subtitle && <p className='mt-1 text-sm text-gray-500'>{subtitle}</p>}
      </div>
      {children && (
        <div className='flex items-center space-x-3'>{children}</div>
      )}
    </div>
  )
}
