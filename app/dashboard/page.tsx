'use client'

import { ModernDashboard } from '@/components/dashboard/modern-dashboard-fixed'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { PageWrapper } from '@/components/dashboard/page-wrapper'

export default function DashboardPage() {
  const { t } = useGlobalLocale()

  return (
    <PageWrapper
      title={t('dashboard.title')}
      subtitle={t('dashboard.overview.description')}
    >
      <ModernDashboard />
    </PageWrapper>
  )
}
