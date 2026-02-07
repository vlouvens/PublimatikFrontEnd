import { DashboardLayoutNew } from '@/components/dashboard/layout-new'


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardLayoutNew>{children}</DashboardLayoutNew>
}
