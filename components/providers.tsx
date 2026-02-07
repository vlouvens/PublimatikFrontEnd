'use client'

import { SessionProvider } from 'next-auth/react'
import { QueryClient, QueryClientProvider } from 'react-query'
import { ReactQueryDevtools } from 'react-query/devtools'
import { useState } from 'react'
import { SidebarProvider } from '@/hooks/useSidebar'
import { InternationalizationProvider } from '@/components/providers/InternationalizationProvider'
// import { SecureAuthProvider } from '@/contexts/SecureAuthContext'
import { AuthProvider } from '@/contexts/AuthContext'
// import { Toaster } from '@/components/ui/toaster'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes
            cacheTime: 10 * 60 * 1000, // 10 minutes
            refetchOnWindowFocus: false,
            retry: (failureCount, error: any) => {
              // Ne pas retry sur les erreurs 401 (authentification)
              if (error?.status === 401) {
                return false
              }
              return failureCount < 3
            },
          },
        },
      })
  )

  return (
    <SessionProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <InternationalizationProvider>
            <SidebarProvider>
              {children}
              <ReactQueryDevtools initialIsOpen={false} />
              {/* <Toaster /> */}
            </SidebarProvider>
          </InternationalizationProvider>
        </QueryClientProvider>
      </AuthProvider>
    </SessionProvider>
  )
}
