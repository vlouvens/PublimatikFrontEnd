// Configuration de l'API Posts
export const POSTS_API_CONFIG = {
  // ✅ FORCER l'utilisation de l'API locale pour éviter le loading infini
  BASE_URL: 'http://localhost:3000',
  ENDPOINTS: {
    POSTS: '/api/posts',
    CREATE_WITH_STATE: '/api/posts/create-with-state',
    MEDIA: '/api/posts/{id}/media',
    PUBLISH: '/api/posts/{id}/publish-now',
    SCHEDULE: '/api/posts/{id}/schedule',
    CANCEL_SCHEDULE: '/api/posts/{id}/cancel-schedule',
    DUPLICATE: '/api/posts/{id}/duplicate',
    ADVANCED_PUBLISH: '/api/posts/{id}/advanced-publish',
    SEARCH: '/api/posts/search',
    FAILED: '/api/posts/failed',
    SCHEDULED: '/api/posts/scheduled',
    DATE_RANGE: '/api/posts/date-range',
    BY_TAG: '/api/posts/by-tag/{tag}',
    STATS: '/api/posts/stats',
    POPULAR_TAGS: '/api/posts/popular-tags',
    BULK_ACTIONS: '/api/posts/bulk-actions',
    SECURE_BULK_ACTIONS: '/api/posts/secure-bulk-actions',
  },
  LIMITS: {
    MAX_PAGE_SIZE: 100,
    MAX_BULK_ACTIONS: 50,
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    RATE_LIMIT: 100, // requêtes par minute
  },
  TIMEOUTS: {
    DEFAULT: 30000, // 30s
    UPLOAD: 120000, // 2min
    BULK_ACTION: 60000, // 1min
  },
} as const;

// Codes d'erreur de l'API
export const API_ERROR_CODES = {
  // Erreurs d'authentification
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  
  // Erreurs de validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_REQUEST: 'INVALID_REQUEST',
  
  // Erreurs métier
  POST_NOT_FOUND: 'POST_NOT_FOUND',
  POST_ALREADY_PUBLISHED: 'POST_ALREADY_PUBLISHED',
  INVALID_PLATFORM: 'INVALID_PLATFORM',
  SCHEDULING_CONFLICT: 'SCHEDULING_CONFLICT',
  
  // Erreurs de fichiers
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  UPLOAD_FAILED: 'UPLOAD_FAILED',
  
  // Erreurs de rate limiting
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  
  // Erreurs serveur
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
} as const;

// Messages d'erreur localisés
export const ERROR_MESSAGES = {
  fr: {
    [API_ERROR_CODES.UNAUTHORIZED]: 'Authentification requise',
    [API_ERROR_CODES.FORBIDDEN]: 'Permissions insuffisantes',
    [API_ERROR_CODES.TOKEN_EXPIRED]: 'Session expirée, veuillez vous reconnecter',
    [API_ERROR_CODES.VALIDATION_ERROR]: 'Données invalides',
    [API_ERROR_CODES.POST_NOT_FOUND]: 'Post introuvable',
    [API_ERROR_CODES.POST_ALREADY_PUBLISHED]: 'Ce post est déjà publié',
    [API_ERROR_CODES.INVALID_PLATFORM]: 'Plateforme non supportée',
    [API_ERROR_CODES.SCHEDULING_CONFLICT]: 'Conflit de programmation',
    [API_ERROR_CODES.FILE_TOO_LARGE]: 'Fichier trop volumineux (max 10MB)',
    [API_ERROR_CODES.INVALID_FILE_TYPE]: 'Type de fichier non supporté',
    [API_ERROR_CODES.UPLOAD_FAILED]: 'Échec du téléchargement',
    [API_ERROR_CODES.RATE_LIMIT_EXCEEDED]: 'Limite de requêtes dépassée',
    [API_ERROR_CODES.INTERNAL_ERROR]: 'Erreur interne du serveur',
    [API_ERROR_CODES.SERVICE_UNAVAILABLE]: 'Service temporairement indisponible',
    NETWORK_ERROR: 'Erreur de connexion réseau',
    TIMEOUT_ERROR: 'Délai d\'attente dépassé',
    UNKNOWN_ERROR: 'Erreur inconnue',
  },
  en: {
    [API_ERROR_CODES.UNAUTHORIZED]: 'Authentication required',
    [API_ERROR_CODES.FORBIDDEN]: 'Insufficient permissions',
    [API_ERROR_CODES.TOKEN_EXPIRED]: 'Session expired, please reconnect',
    [API_ERROR_CODES.VALIDATION_ERROR]: 'Invalid data',
    [API_ERROR_CODES.POST_NOT_FOUND]: 'Post not found',
    [API_ERROR_CODES.POST_ALREADY_PUBLISHED]: 'This post is already published',
    [API_ERROR_CODES.INVALID_PLATFORM]: 'Unsupported platform',
    [API_ERROR_CODES.SCHEDULING_CONFLICT]: 'Scheduling conflict',
    [API_ERROR_CODES.FILE_TOO_LARGE]: 'File too large (max 10MB)',
    [API_ERROR_CODES.INVALID_FILE_TYPE]: 'Unsupported file type',
    [API_ERROR_CODES.UPLOAD_FAILED]: 'Upload failed',
    [API_ERROR_CODES.RATE_LIMIT_EXCEEDED]: 'Rate limit exceeded',
    [API_ERROR_CODES.INTERNAL_ERROR]: 'Internal server error',
    [API_ERROR_CODES.SERVICE_UNAVAILABLE]: 'Service temporarily unavailable',
    NETWORK_ERROR: 'Network connection error',
    TIMEOUT_ERROR: 'Request timeout',
    UNKNOWN_ERROR: 'Unknown error',
  },
} as const;

// Types d'erreur
export type ApiErrorCode = typeof API_ERROR_CODES[keyof typeof API_ERROR_CODES];
export type SupportedLanguage = keyof typeof ERROR_MESSAGES;

// Configuration des retry
export const RETRY_CONFIG = {
  MAX_ATTEMPTS: 3,
  BASE_DELAY: 1000, // 1s
  MAX_DELAY: 10000, // 10s
  BACKOFF_MULTIPLIER: 2,
} as const;

// Configuration de la sécurité
export const SECURITY_CONFIG = {
  // Headers de sécurité
  SECURITY_HEADERS: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
  },
  
  // Validation des tokens
  TOKEN_VALIDATION: {
    MIN_LENGTH: 32,
    MAX_LENGTH: 2048,
  },
  
  // Sanitisation des données
  SANITIZATION: {
    MAX_CONTENT_LENGTH: 10000, // 10KB
    MAX_TITLE_LENGTH: 200,
    MAX_TAG_LENGTH: 50,
    MAX_TAGS_COUNT: 20,
  },
} as const;
