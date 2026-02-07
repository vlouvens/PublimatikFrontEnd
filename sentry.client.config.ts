import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Performance Monitoring
  tracesSampleRate: 1.0,

  // Session Replay
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,

  // Environment
  environment: process.env.NODE_ENV,

  // Before send function to filter sensitive data
  beforeSend(event) {
    // Remove sensitive data from URLs
    if (event.request?.url) {
      event.request.url = event.request.url.replace(/token=[^&]*/, 'token=***')
    }

    // Remove sensitive data from headers
    if (event.request?.headers) {
      const headers = event.request.headers as Record<string, string>
      if (headers.authorization) {
        headers.authorization = '***'
      }
    }

    return event
  },

  // Ignore certain errors
  ignoreErrors: [
    // Ignore network errors that are likely temporary
    'Network request failed',
    'Failed to fetch',
    'NetworkError',

    // Ignore common browser errors
    'ResizeObserver loop limit exceeded',
    'Non-Error promise rejection captured',

    // Ignore specific error patterns
    /^Loading chunk \d+ failed$/,
    /^ChunkLoadError: Loading chunk \d+ failed$/,
  ],

  // Configure integrations
  integrations: [
    Sentry.replayIntegration({
      // Additional Replay configuration
      maskAllText: false,
      blockAllMedia: false,
    }),
  ],
})
