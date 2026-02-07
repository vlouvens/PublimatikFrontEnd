/**
 * Composant d'affichage d'erreurs pour l'authentification
 *
 * Principes appliqués:
 * - Single Responsibility: Affichage d'erreurs uniquement
 * - Réutilisabilité: Composant générique
 * - Accessibilité: Support des lecteurs d'écran
 */

'use client'

import React from 'react'
import { AlertCircle, X } from 'lucide-react'

// ========================================
// INTERFACES
// ========================================

interface ErrorAlertProps {
  error: string | null
  onClose?: () => void
  className?: string
  variant?: 'error' | 'warning' | 'info'
  showIcon?: boolean
  closable?: boolean
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

/**
 * Composant d'alerte d'erreur réutilisable
 * Optimisé pour l'accessibilité et l'UX
 */
export function ErrorAlert({
  error,
  onClose,
  className = '',
  variant = 'error',
  showIcon = true,
  closable = true,
}: ErrorAlertProps) {
  if (!error) return null

  // Configuration des styles selon la variante
  const variantStyles = {
    error: {
      container: 'bg-red-50 border-red-200 text-red-800',
      icon: 'text-red-400',
      closeButton: 'text-red-500 hover:bg-red-100',
    },
    warning: {
      container: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      icon: 'text-yellow-400',
      closeButton: 'text-yellow-500 hover:bg-yellow-100',
    },
    info: {
      container: 'bg-blue-50 border-blue-200 text-blue-800',
      icon: 'text-blue-400',
      closeButton: 'text-blue-500 hover:bg-blue-100',
    },
  }

  const styles = variantStyles[variant]

  return (
    <div
      className={`border rounded-md p-4 ${styles.container} ${className}`}
      role='alert'
      aria-live='polite'
    >
      <div className='flex'>
        {showIcon && (
          <div className='flex-shrink-0'>
            <AlertCircle className={`h-5 w-5 ${styles.icon}`} />
          </div>
        )}
        <div className={`flex-1 ${showIcon ? 'ml-3' : ''}`}>
          <p className='text-sm font-medium'>{error}</p>
        </div>
        {closable && onClose && (
          <div className='ml-auto pl-3'>
            <div className='-mx-1.5 -my-1.5'>
              <button
                onClick={onClose}
                className={`inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2 ${styles.closeButton}`}
                aria-label="Fermer l'alerte"
              >
                <X className='h-4 w-4' />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ========================================
// HOOK UTILITAIRE
// ========================================

/**
 * Hook pour gérer les erreurs avec auto-dismiss
 */
export function useErrorAlert(initialError: string | null = null) {
  const [error, setError] = React.useState<string | null>(initialError)

  const showError = React.useCallback((errorMessage: string) => {
    setError(errorMessage)
  }, [])

  const clearError = React.useCallback(() => {
    setError(null)
  }, [])

  // Auto-dismiss après 10 secondes
  React.useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null)
      }, 10000)

      return () => clearTimeout(timer)
    }
  }, [error])

  return { error, showError, clearError }
}
