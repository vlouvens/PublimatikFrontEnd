import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { User, Settings, Home, ArrowLeft } from 'lucide-react'
import { Button } from '../ui/button'
import { cn } from '../../lib/utils'

const navigationItems = [
  {
    name: 'Tableau de bord',
    href: '/dashboard',
    icon: Home,
  },
  {
    name: 'Mon Profil',
    href: '/dashboard/profile',
    icon: User,
  },
  {
    name: 'Paramètres',
    href: '/dashboard/settings',
    icon: Settings,
  },
]

export function DashboardNavigation() {
  const pathname = usePathname()

  return (
    <div className='flex items-center gap-2 mb-6'>
      {navigationItems.map(item => {
        const isActive = pathname === item.href
        const Icon = item.icon

        return (
          <Link key={item.href} href={item.href}>
            <Button
              variant={isActive ? 'default' : 'outline'}
              size='sm'
              className={cn(
                'flex items-center gap-2',
                isActive && 'bg-blue-600 hover:bg-blue-700'
              )}
            >
              <Icon className='h-4 w-4' />
              {item.name}
            </Button>
          </Link>
        )
      })}
    </div>
  )
}

export function ProfileSettingsNavigation() {
  const pathname = usePathname()

  return (
    <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 p-4 bg-gray-50 rounded-lg'>
      <div className='flex items-center gap-4'>
        <Link href='/dashboard'>
          <Button variant='ghost' size='sm' className='flex items-center gap-2'>
            <ArrowLeft className='h-4 w-4' />
            Retour au dashboard
          </Button>
        </Link>

        <div className='h-6 w-px bg-gray-300' />

        <div className='flex items-center gap-2'>
          <Link href='/dashboard/profile'>
            <Button
              variant={pathname === '/dashboard/profile' ? 'default' : 'ghost'}
              size='sm'
              className='flex items-center gap-2'
            >
              <User className='h-4 w-4' />
              Mon Profil
            </Button>
          </Link>

          <Link href='/dashboard/settings'>
            <Button
              variant={pathname === '/dashboard/settings' ? 'default' : 'ghost'}
              size='sm'
              className='flex items-center gap-2'
            >
              <Settings className='h-4 w-4' />
              Paramètres
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
