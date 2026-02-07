import { API_ERROR_CODES, ERROR_MESSAGES, RETRY_CONFIG, ApiErrorCode, SupportedLanguage } from './posts-api-config';
import { ApiError } from '@/types/posts';

// Interface pour la gestion des erreurs
export interface ErrorHandlingOptions {
  retry?: boolean;
  maxRetries?: number;
  onRetry?: (attempt: number, error: ApiError) => void;
  onFinalError?: (error: ApiError) => void;
  language?: SupportedLanguage;
}

// Classe de gestion des erreurs de l'API Posts
export class PostsErrorHandler {
  private static instance: PostsErrorHandler;
  private retryCounts: Map<string, number> = new Map();
  private language: SupportedLanguage = 'fr';

  private constructor() {}

  public static getInstance(): PostsErrorHandler {
    if (!PostsErrorHandler.instance) {
      PostsErrorHandler.instance = new PostsErrorHandler();
    }
    return PostsErrorHandler.instance;
  }

  /**
   * Définit la langue pour les messages d'erreur
   */
  public setLanguage(language: SupportedLanguage): void {
    this.language = language;
  }

  /**
   * Gère une erreur de l'API avec logique de retry
   */
  public async handleError<T>(
    error: any,
    operation: () => Promise<T>,
    options: ErrorHandlingOptions = {}
  ): Promise<T> {
    const {
      retry = true,
      maxRetries = RETRY_CONFIG.MAX_ATTEMPTS,
      onRetry,
      onFinalError,
      language = this.language
    } = options;

    // Normaliser l'erreur
    const normalizedError = this.normalizeError(error, language);
    
    // Vérifier si l'erreur est récupérable
    if (!this.isRecoverableError(normalizedError) || !retry) {
      if (onFinalError) {
        onFinalError(normalizedError);
      }
      throw normalizedError;
    }

    // Logique de retry avec backoff exponentiel
    let lastError = normalizedError;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        if (onRetry) {
          onRetry(attempt, lastError);
        }

        // Attendre avant de réessayer (sauf pour le premier essai)
        if (attempt > 1) {
          const delay = this.calculateBackoffDelay(attempt);
          await this.delay(delay);
        }

        // Réessayer l'opération
        return await operation();
      } catch (error) {
        lastError = this.normalizeError(error, language);
        
        // Si c'est le dernier essai ou si l'erreur n'est plus récupérable
        if (attempt === maxRetries || !this.isRecoverableError(lastError)) {
          if (onFinalError) {
            onFinalError(lastError);
          }
          throw lastError;
        }
      }
    }

    throw lastError;
  }

  /**
   * Normalise une erreur en objet ApiError standardisé
   */
  private normalizeError(error: any, language: SupportedLanguage): ApiError {
    // Si c'est déjà un ApiError, le retourner
    if (error && typeof error === 'object' && 'message' in error && 'code' in error) {
      return error as ApiError;
    }

    // Extraire les informations de l'erreur
    let message = 'Une erreur inattendue s\'est produite';
    let code: ApiErrorCode = API_ERROR_CODES.UNKNOWN_ERROR;
    let details: any = null;

    if (error instanceof Error) {
      message = error.message;
      
      // Mapper les erreurs réseau
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        code = API_ERROR_CODES.NETWORK_ERROR;
      } else if (error.name === 'AbortError') {
        code = API_ERROR_CODES.TIMEOUT_ERROR;
      }
    } else if (typeof error === 'string') {
      message = error;
    } else if (error && typeof error === 'object') {
      // Erreur de réponse HTTP
      if (error.status) {
        switch (error.status) {
          case 401:
            code = API_ERROR_CODES.UNAUTHORIZED;
            break;
          case 403:
            code = API_ERROR_CODES.FORBIDDEN;
            break;
          case 404:
            code = API_ERROR_CODES.POST_NOT_FOUND;
            break;
          case 409:
            code = API_ERROR_CODES.SCHEDULING_CONFLICT;
            break;
          case 422:
            code = API_ERROR_CODES.VALIDATION_ERROR;
            break;
          case 429:
            code = API_ERROR_CODES.RATE_LIMIT_EXCEEDED;
            break;
          case 500:
            code = API_ERROR_CODES.INTERNAL_ERROR;
            break;
          case 503:
            code = API_ERROR_CODES.SERVICE_UNAVAILABLE;
            break;
        }
      }
      
      message = error.message || error.error || message;
      details = error.details || error.data || null;
    }

    // Traduire le message si possible
    const translatedMessage = this.translateError(code, message, language);

    return {
      message: translatedMessage,
      code,
      details,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Traduit un message d'erreur selon la langue
   */
  private translateError(code: ApiErrorCode, fallbackMessage: string, language: SupportedLanguage): string {
    const messages = ERROR_MESSAGES[language];
    if (messages && messages[code]) {
      return messages[code];
    }
    return fallbackMessage;
  }

  /**
   * Détermine si une erreur est récupérable (peut être retentée)
   */
  private isRecoverableError(error: ApiError): boolean {
    const nonRecoverableCodes = [
      API_ERROR_CODES.UNAUTHORIZED,
      API_ERROR_CODES.FORBIDDEN,
      API_ERROR_CODES.VALIDATION_ERROR,
      API_ERROR_CODES.POST_NOT_FOUND,
      API_ERROR_CODES.INVALID_PLATFORM,
      API_ERROR_CODES.FILE_TOO_LARGE,
      API_ERROR_CODES.INVALID_FILE_TYPE,
    ];

    return !nonRecoverableCodes.includes(error.code);
  }

  /**
   * Calcule le délai de retry avec backoff exponentiel
   */
  private calculateBackoffDelay(attempt: number): number {
    const delay = RETRY_CONFIG.BASE_DELAY * Math.pow(RETRY_CONFIG.BACKOFF_MULTIPLIER, attempt - 1);
    return Math.min(delay, RETRY_CONFIG.MAX_DELAY);
  }

  /**
   * Délai asynchrone
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Gère les erreurs de validation des données
   */
  public handleValidationError(field: string, value: any, rule: string): ApiError {
    return {
      message: `Validation échouée pour le champ '${field}': ${rule}`,
      code: API_ERROR_CODES.VALIDATION_ERROR,
      details: { field, value, rule },
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Gère les erreurs de rate limiting
   */
  public handleRateLimitError(limit: number, window: number): ApiError {
    return {
      message: `Limite de ${limit} requêtes par ${window} secondes dépassée`,
      code: API_ERROR_CODES.RATE_LIMIT_EXCEEDED,
      details: { limit, window },
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Gère les erreurs de timeout
   */
  public handleTimeoutError(timeout: number): ApiError {
    return {
      message: `Délai d'attente de ${timeout}ms dépassé`,
      code: API_ERROR_CODES.TIMEOUT_ERROR,
      details: { timeout },
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Nettoie les erreurs stockées (pour éviter les fuites mémoire)
   */
  public cleanup(): void {
    this.retryCounts.clear();
  }

  /**
   * Obtient les statistiques de retry
   */
  public getRetryStats(): Map<string, number> {
    return new Map(this.retryCounts);
  }
}

// Instance singleton
export const postsErrorHandler = PostsErrorHandler.getInstance();
