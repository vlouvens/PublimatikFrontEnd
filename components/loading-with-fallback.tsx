'use client'

import React, { useEffect } from 'react'
import { Loader2 } from 'lucide-react'

interface LoadingWithFallbackProps {
  onFallback: () => void
  loadingMessage?: string
  timeout?: number
}

export const LoadingWithFallback: React.FC<LoadingWithFallbackProps> = ({
  onFallback,
  loadingMessage = 'Chargement...',
  timeout = 3000
}) => {
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      console.log('[LoadingWithFallback] Timeout atteint, déclenchement du fallback')
      onFallback()
    }, timeout)

    return () => clearTimeout(timeoutId)
  }, [onFallback, timeout])

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Chargement...
          </h3>
          <p className="text-gray-500">
            {loadingMessage}
          </p>
          <p className="text-sm text-gray-400 mt-2">
            Affichage des données de démo dans quelques secondes...
          </p>
        </div>
      </div>
    </div>
  )
}
