import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { User, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { authService } from '@/services/authService'
import { toast } from '@/hooks/use-toast'

interface Props {
  collapsed: boolean
}

export function SidebarUserFooter({ collapsed }: Props) {
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(
    null
  )

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await authService.getProfile()
        setUser({
          name:
            res.data.name ||
            `${res.data.firstName || ''} ${res.data.lastName || ''}`.trim(),
          email: res.data.email,
        })
      } catch {
        setUser(null)
      }
    }
    fetchProfile()
  }, [])

  const handleSignOut = async () => {
    try {
      await authService.logout()
      if (typeof window !== 'undefined') {
        document.cookie.split(';').forEach(c => {
          document.cookie = c
            .replace(/^ +/, '')
            .replace(/=.*/, '=;expires=' + new Date().toUTCString() + ';path=/')
        })
        localStorage.clear()
        sessionStorage.clear()
      }
      toast({
        title: 'Déconnexion',
        description: 'Vous avez été déconnecté avec succès.',
      })
      window.location.href = '/login'
    } catch {
      toast({
        title: 'Erreur',
        description: 'La déconnexion a échoué.',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className='border-t border-gray-200 p-4'>
      <div
        className={cn(
          'flex items-center gap-3 mb-3 relative group',
          collapsed && 'justify-center'
        )}
      >
        <div className='w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center'>
          <User className='w-5 h-5 text-white' />
        </div>
        {!collapsed && (
          <div className='flex-1 min-w-0'>
            <p className='text-sm font-medium text-gray-900 truncate'>
              {user?.name || 'Utilisateur'}
            </p>
            <p className='text-xs text-gray-500 truncate'>
              {user?.email || ''}
            </p>
          </div>
        )}

        {/* Tooltip profil en mode réduit */}
        {collapsed && (
          <div className='absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50'>
            {user?.name || 'Utilisateur'}
            <br />
            <span className='text-gray-300'>{user?.email || ''}</span>
          </div>
        )}
      </div>

      <div className='relative group'>
        <Button
          variant='ghost'
          size='sm'
          className={cn(
            'w-full text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors',
            collapsed && 'px-2 justify-center'
          )}
          onClick={handleSignOut}
        >
          <LogOut className='w-4 h-4' />
          {!collapsed && <span className='ml-2'>Déconnexion</span>}
        </Button>

        {/* Tooltip déconnexion en mode réduit */}
        {collapsed && (
          <div className='absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50'>
            Déconnexion
          </div>
        )}
      </div>
    </div>
  )
}
