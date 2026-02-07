/**
 * Providers modernes avec authentification API
 * Remplace le système NextAuth par la nouvelle API d'authentification
 */

'use client'

import { QueryClient, QueryClientProvider } from 'react-query'
import { ReactQueryDevtools } from 'react-query/devtools'
import { useState } from 'react'
import { SidebarProvider } from '@/hooks/useSidebar'
import { InternationalizationProvider } from '@/components/providers/InternationalizationProvider'
import { AppAuthProvider } from '@/components/providers/AuthProvider'

/**
 * Configuration optimisée de React Query
 */
function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        cacheTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error: any) => {
          if (error?.status === 401 || error?.status === 403) {
            return false
          }
          return failureCount < 3
        },
      },
      mutations: {
        retry: (failureCount, error: any) => {
          if (error?.status === 401 || error?.status === 403) {
            return false
          }
          return failureCount < 2
        },
      },
    },
  })
}

/**
 * Providers modernes de l'application
 */
export function ModernProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(createQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      <AppAuthProvider>
        <InternationalizationProvider>
          <SidebarProvider>
            {children}
            {process.env.NODE_ENV === 'development' && (
              <ReactQueryDevtools initialIsOpen={false} />
            )}
          </SidebarProvider>
        </InternationalizationProvider>
      </AppAuthProvider>
    </QueryClientProvider>
  )
}

/**
 * Export principal pour remplacement direct
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return <ModernProviders>{children}</ModernProviders>
}
