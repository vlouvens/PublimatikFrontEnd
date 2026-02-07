// Système de logging structuré pour Publimatik

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4,
}

export interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  context?: string
  userId?: string
  sessionId?: string
  requestId?: string
  metadata?: Record<string, any>
  error?: Error
}

class Logger {
  private logLevel: LogLevel
  private isDevelopment: boolean

  constructor() {
    const envLogLevel = process.env.LOG_LEVEL as keyof typeof LogLevel
    this.logLevel =
      envLogLevel && LogLevel[envLogLevel]
        ? LogLevel[envLogLevel]
        : LogLevel.INFO
    this.isDevelopment = process.env.NODE_ENV === 'development'
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.logLevel
  }

  private formatLog(entry: Omit<LogEntry, 'timestamp'>): LogEntry {
    return {
      ...entry,
      timestamp: new Date().toISOString(),
    }
  }

  private output(entry: LogEntry): void {
    if (!this.shouldLog(entry.level)) return

    const logEntry = this.formatLog(entry)

    if (this.isDevelopment) {
      // Log coloré en développement
      const colors = {
        [LogLevel.DEBUG]: '\x1b[36m', // Cyan
        [LogLevel.INFO]: '\x1b[32m', // Green
        [LogLevel.WARN]: '\x1b[33m', // Yellow
        [LogLevel.ERROR]: '\x1b[31m', // Red
        [LogLevel.FATAL]: '\x1b[35m', // Magenta
      }

      const reset = '\x1b[0m'
      const levelNames = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL']

      console.log(
        `${colors[entry.level]}[${levelNames[entry.level]}]${reset} ${entry.timestamp} ${entry.message}`,
        entry.metadata ? entry.metadata : '',
        entry.error ? entry.error : ''
      )
    } else {
      // Log JSON en production
      console.log(JSON.stringify(logEntry))
    }
  }

  debug(
    message: string,
    metadata?: Record<string, any>,
    context?: string
  ): void {
    this.output({
      level: LogLevel.DEBUG,
      message,
      context,
      metadata,
      timestamp: new Date().toISOString(),
    })
  }

  info(
    message: string,
    metadata?: Record<string, any>,
    context?: string
  ): void {
    this.output({
      level: LogLevel.INFO,
      message,
      context,
      metadata,
      timestamp: new Date().toISOString(),
    })
  }

  warn(
    message: string,
    metadata?: Record<string, any>,
    context?: string
  ): void {
    this.output({
      level: LogLevel.WARN,
      message,
      context,
      metadata,
      timestamp: new Date().toISOString(),
    })
  }

  error(
    message: string,
    error?: Error,
    metadata?: Record<string, any>,
    context?: string
  ): void {
    this.output({
      level: LogLevel.ERROR,
      message,
      context,
      metadata,
      error,
      timestamp: new Date().toISOString(),
    })
  }

  fatal(
    message: string,
    error?: Error,
    metadata?: Record<string, any>,
    context?: string
  ): void {
    this.output({
      level: LogLevel.FATAL,
      message,
      context,
      metadata,
      error,
      timestamp: new Date().toISOString(),
    })
  }

  // Logs spécifiques à l'application
  userAction(userId: string, action: string, details?: any): void {
    this.info(
      `User action: ${action}`,
      {
        userId,
        action,
        details,
      },
      'USER_ACTION'
    )
  }

  apiCall(
    endpoint: string,
    method: string,
    statusCode: number,
    duration: number
  ): void {
    this.info(
      `API call: ${method} ${endpoint}`,
      {
        endpoint,
        method,
        statusCode,
        duration,
      },
      'API_CALL'
    )
  }

  databaseQuery(query: string, duration: number, table?: string): void {
    this.debug(
      `Database query executed`,
      {
        query,
        duration,
        table,
      },
      'DATABASE'
    )
  }

  authentication(
    userId: string,
    action: 'login' | 'logout' | 'register',
    success: boolean
  ): void {
    this.info(
      `Authentication: ${action}`,
      {
        userId,
        action,
        success,
      },
      'AUTH'
    )
  }

  performance(operation: string, duration: number, metadata?: any): void {
    this.info(
      `Performance: ${operation}`,
      {
        operation,
        duration,
        ...metadata,
      },
      'PERFORMANCE'
    )
  }

  security(event: string, userId?: string, ip?: string, details?: any): void {
    this.warn(
      `Security event: ${event}`,
      {
        event,
        userId,
        ip,
        details,
      },
      'SECURITY'
    )
  }

  // Logs pour les erreurs spécifiques
  validationError(field: string, value: any, rule: string): void {
    this.warn(
      `Validation error: ${field}`,
      {
        field,
        value,
        rule,
      },
      'VALIDATION'
    )
  }

  rateLimitExceeded(userId: string, endpoint: string): void {
    this.warn(
      `Rate limit exceeded`,
      {
        userId,
        endpoint,
      },
      'RATE_LIMIT'
    )
  }

  fileUpload(fileName: string, fileSize: number, success: boolean): void {
    this.info(
      `File upload: ${fileName}`,
      {
        fileName,
        fileSize,
        success,
      },
      'FILE_UPLOAD'
    )
  }

  // Logs pour les fonctionnalités métier
  postCreated(postId: string, userId: string, platform: string[]): void {
    this.info(
      `Post created`,
      {
        postId,
        userId,
        platform,
      },
      'POST'
    )
  }

  postPublished(postId: string, userId: string, platform: string[]): void {
    this.info(
      `Post published`,
      {
        postId,
        userId,
        platform,
      },
      'POST'
    )
  }

  aiSuggestionGenerated(userId: string, industry: string, count: number): void {
    this.info(
      `AI suggestion generated`,
      {
        userId,
        industry,
        count,
      },
      'AI'
    )
  }

  subscriptionChanged(userId: string, oldPlan: string, newPlan: string): void {
    this.info(
      `Subscription changed`,
      {
        userId,
        oldPlan,
        newPlan,
      },
      'SUBSCRIPTION'
    )
  }
}

// Instance singleton du logger
export const logger = new Logger()

// Hook React pour le logging côté client
export const useLogger = () => {
  const log = {
    debug: (message: string, metadata?: any) => {
      if (typeof window !== 'undefined') {
        logger.debug(message, metadata, 'CLIENT')
      }
    },
    info: (message: string, metadata?: any) => {
      if (typeof window !== 'undefined') {
        logger.info(message, metadata, 'CLIENT')
      }
    },
    warn: (message: string, metadata?: any) => {
      if (typeof window !== 'undefined') {
        logger.warn(message, metadata, 'CLIENT')
      }
    },
    error: (message: string, error?: Error, metadata?: any) => {
      if (typeof window !== 'undefined') {
        logger.error(message, error, metadata, 'CLIENT')
      }
    },
  }

  return log
}

// Middleware pour logger les requêtes API
export const apiLogger = (req: any, res: any, next: any) => {
  const start = Date.now()

  res.on('finish', () => {
    const duration = Date.now() - start
    logger.apiCall(req.path, req.method, res.statusCode, duration)
  })

  next()
}

// Fonction pour logger les erreurs non gérées
export const setupGlobalErrorLogging = () => {
  if (typeof window !== 'undefined') {
    window.addEventListener('error', event => {
      logger.error(
        'Unhandled JavaScript error',
        event.error,
        {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
        'CLIENT'
      )
    })

    window.addEventListener('unhandledrejection', event => {
      logger.error(
        'Unhandled promise rejection',
        event.reason,
        {
          reason: event.reason,
        },
        'CLIENT'
      )
    })
  }
}
