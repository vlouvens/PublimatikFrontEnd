/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuration pour Docker et production
  output: 'standalone',

  // Configuration des images
  images: {
    domains: [
      'localhost',
      '0.0.0.0',
      'api.publimatik.com',
      'api-staging.publimatik.com',
    ],
  },

  // Réécritures pour le développement: proxy local vers le backend pour éviter le CORS
  async rewrites() {
    // ✅ Désactiver le proxy en mode fallback - utiliser l'API interne /api
    if (
      process.env.NODE_ENV !== 'production' &&
      process.env.AUTH_MODE === 'backend'
    ) {
      return [
        {
          source: '/backend/:path*',
          destination: 'http://localhost:5080/:path*',
        },
      ]
    }
    return []
  },

  // Variables d'environnement publiques
  env: {
    NEXT_PUBLIC_API_BASE_URL: process.env.API_BASE_URL,
    NEXT_PUBLIC_API_TIMEOUT: process.env.API_TIMEOUT,
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.STRIPE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SUPPORTED_LOCALES: process.env.SUPPORTED_LOCALES,
    NEXT_PUBLIC_DEFAULT_LOCALE: process.env.DEFAULT_LOCALE,
    NEXT_PUBLIC_MAX_UPLOAD_SIZE: process.env.MAX_UPLOAD_SIZE,
    NEXT_PUBLIC_SUPPORTED_FILE_TYPES: process.env.SUPPORTED_FILE_TYPES,
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    JWT_SECRET: process.env.JWT_SECRET,
  },

  // En-têtes de sécurité
  async headers() {
    const ContentSecurityPolicy = `
      default-src 'self';
      script-src 'self' 'unsafe-eval' 'unsafe-inline';
      style-src 'self' 'unsafe-inline';
      img-src * blob: data:;
      connect-src *;
      font-src 'self';
      frame-src *;
    `
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: ContentSecurityPolicy.replace(/\s{2,}/g, ' ').trim(),
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ]
  },

  // Configuration pour Docker
  experimental: {
    outputFileTracingRoot: undefined,
  },

  // Configuration de compilation
  typescript: {
    ignoreBuildErrors: false,
  },

  // Configuration ESLint
  eslint: {
    ignoreDuringBuilds: false,
  },
}

module.exports = nextConfig
