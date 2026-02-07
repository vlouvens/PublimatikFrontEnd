'use client'

import { useState } from 'react'
import { DashboardLayoutNew } from '@/components/dashboard/layout-new'
import { Card } from '@/components/ui/card'

export default function SettingsPage() {
  return (
    <DashboardLayoutNew>
      <div className='space-y-8'>
        <h1 className='text-2xl font-bold text-gray-900'>Paramètres</h1>
        <Card className='p-6'>
          <p>Page de paramètres en construction...</p>
        </Card>
      </div>
    </DashboardLayoutNew>
  )
}
