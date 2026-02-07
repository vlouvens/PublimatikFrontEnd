'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { LogOut, AlertTriangle } from 'lucide-react'

interface LogoutConfirmationProps {
  isOpen: boolean
  onClose: () => void
  callbackUrl?: string
}

export function LogoutConfirmation({
  isOpen,
  onClose,
  callbackUrl = '/',
}: LogoutConfirmationProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleLogout = async () => {
    setIsLoading(true)
    try {
      const url =
        callbackUrl && callbackUrl !== '/'
          ? `/logout?callback=${encodeURIComponent(callbackUrl)}`
          : '/logout'
      window.location.href = url
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error)
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <AlertTriangle className='w-5 h-5 text-orange-500' />
            Confirmer la déconnexion
          </DialogTitle>
          <DialogDescription>
            Êtes-vous sûr de vouloir vous déconnecter ? Vous devrez vous
            reconnecter pour accéder à votre compte.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className='flex gap-2'>
          <Button variant='outline' onClick={onClose} disabled={isLoading}>
            Annuler
          </Button>
          <Button
            variant='destructive'
            onClick={handleLogout}
            disabled={isLoading}
            className='flex items-center gap-2'
          >
            {isLoading ? (
              <>
                <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin' />
                Déconnexion...
              </>
            ) : (
              <>
                <LogOut className='w-4 h-4' />
                Se déconnecter
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
