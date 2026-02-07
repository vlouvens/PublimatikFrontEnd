'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCw, Home, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { logger } from '@/lib/logger'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
}

interface State {
  hasError: boolean
  error?: Error
  errorInfo?: ErrorInfo
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Logger l'erreur
    logger.error(
      'React Error Boundary caught an error',
      error,
      {
        componentStack: errorInfo.componentStack,
        errorBoundary: true,
      },
      'ERROR_BOUNDARY'
    )

    // Appeler le callback personnalisé
    this.props.onError?.(error, errorInfo)

    this.setState({
      error,
      errorInfo,
    })
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined })
  }

  private handleGoHome = () => {
    window.location.href = '/dashboard'
  }

  private handleGoBack = () => {
    window.history.back()
  }

  render() {
    if (this.state.hasError) {
      // Fallback personnalisé
      if (this.props.fallback) {
        return this.props.fallback
      }

      // Fallback par défaut
      return (
        <div className='min-h-screen flex items-center justify-center bg-gray-50 p-4'>
          <Card className='w-full max-w-md'>
            <CardHeader className='text-center'>
              <div className='mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4'>
                <AlertTriangle className='w-8 h-8 text-red-600' />
              </div>
              <CardTitle className='text-xl text-red-600'>
                Oups ! Quelque chose s'est mal passé
              </CardTitle>
              <CardDescription>
                Une erreur inattendue s'est produite. Nos équipes ont été
                notifiées.
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className='bg-gray-100 p-3 rounded-lg'>
                  <h4 className='font-medium text-sm mb-2'>
                    Détails de l'erreur (développement):
                  </h4>
                  <pre className='text-xs text-gray-700 overflow-auto'>
                    {this.state.error.toString()}
                  </pre>
                  {this.state.errorInfo && (
                    <details className='mt-2'>
                      <summary className='text-xs text-gray-600 cursor-pointer'>
                        Stack trace
                      </summary>
                      <pre className='text-xs text-gray-700 mt-1 overflow-auto'>
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </details>
                  )}
                </div>
              )}

              <div className='flex flex-col gap-2'>
                <Button onClick={this.handleRetry} className='w-full'>
                  <RefreshCw className='w-4 h-4 mr-2' />
                  Réessayer
                </Button>

                <div className='flex gap-2'>
                  <Button
                    variant='outline'
                    onClick={this.handleGoBack}
                    className='flex-1'
                  >
                    <ArrowLeft className='w-4 h-4 mr-2' />
                    Retour
                  </Button>
                  <Button
                    variant='outline'
                    onClick={this.handleGoHome}
                    className='flex-1'
                  >
                    <Home className='w-4 h-4 mr-2' />
                    Accueil
                  </Button>
                </div>
              </div>

              <div className='text-center text-xs text-gray-500'>
                <p>Erreur ID: {this.state.error?.name || 'UNKNOWN'}</p>
                <p>Timestamp: {new Date().toISOString()}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}

// Hook pour utiliser l'ErrorBoundary dans les composants fonctionnels
export const useErrorHandler = () => {
  const handleError = (error: Error, context?: string) => {
    logger.error(
      `Error in ${context || 'component'}`,
      error,
      {
        context,
        timestamp: new Date().toISOString(),
      },
      'CLIENT'
    )
  }

  const handleAsyncError = (
    asyncFn: () => Promise<any>,
    context?: string
  ): Promise<any> => {
    return asyncFn().catch(error => {
      handleError(error as Error, context)
      return null
    })
  }

  return {
    handleError,
    handleAsyncError,
  }
}

// Composant pour afficher les erreurs de manière élégante
export const ErrorDisplay = ({
  error,
  onRetry,
  onDismiss,
}: {
  error: Error
  onRetry?: () => void
  onDismiss?: () => void
}) => {
  return (
    <Card className='border-red-200 bg-red-50'>
      <CardHeader className='pb-2'>
        <div className='flex items-center gap-2'>
          <AlertTriangle className='w-5 h-5 text-red-600' />
          <CardTitle className='text-red-800 text-lg'>Erreur</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <p className='text-red-700 mb-4'>
          {error.message || "Une erreur inattendue s'est produite"}
        </p>

        <div className='flex gap-2'>
          {onRetry && (
            <Button size='sm' onClick={onRetry}>
              <RefreshCw className='w-4 h-4 mr-2' />
              Réessayer
            </Button>
          )}
          {onDismiss && (
            <Button size='sm' variant='outline' onClick={onDismiss}>
              Fermer
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// HOC pour wrapper les composants avec ErrorBoundary
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  fallback?: ReactNode
) => {
  return (props: P) => (
    <ErrorBoundary fallback={fallback}>
      <Component {...props} />
    </ErrorBoundary>
  )
}
