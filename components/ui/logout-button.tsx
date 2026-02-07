'use client'

import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface LogoutButtonProps {
  variant?:
    | 'default'
    | 'destructive'
    | 'outline'
    | 'secondary'
    | 'ghost'
    | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  className?: string
  children?: React.ReactNode
  callbackUrl?: string
}

export function LogoutButton({
  variant = 'ghost',
  size = 'default',
  className,
  children,
  callbackUrl = '/',
}: LogoutButtonProps) {
  const handleSignOut = () => {
    const url =
      callbackUrl && callbackUrl !== '/'
        ? `/logout?callback=${encodeURIComponent(callbackUrl)}`
        : '/logout'
    window.location.href = url
  }

  return (
    <Button
      variant={variant}
      size={size}
      className={cn(
        'flex items-center gap-2',
        variant === 'destructive' && 'text-red-600 hover:bg-red-50',
        className
      )}
      onClick={handleSignOut}
    >
      <LogOut className='h-4 w-4' />
      {children || 'Se déconnecter'}
    </Button>
  )
}
