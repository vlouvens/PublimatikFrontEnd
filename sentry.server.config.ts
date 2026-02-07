import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.SENTRY_DSN,

  // Performance Monitoring
  tracesSampleRate: 1.0,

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
      if (headers.cookie) {
        headers.cookie = '***'
      }
    }

    // Remove sensitive data from user context
    if (event.user) {
      delete event.user.email
      delete event.user.ip_address
    }

    return event
  },

  // Ignore certain errors
  ignoreErrors: [
    // Ignore database connection errors
    'ECONNREFUSED',
    'ENOTFOUND',
    'ETIMEDOUT',

    // Ignore authentication errors
    'Unauthorized',
    'Forbidden',

    // Ignore specific error patterns
    /^PrismaClientKnownRequestError/,
    /^PrismaClientUnknownRequestError/,
  ],

  // Configure integrations
  integrations: [
    // Add any server-specific integrations here
  ],

  // Set maximum event size
  maxBreadcrumbs: 50,

  // Configure sampling
  profilesSampleRate: 1.0,
})
