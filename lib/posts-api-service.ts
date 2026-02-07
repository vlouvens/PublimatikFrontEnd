import { 
  POSTS_API_CONFIG, 
  SECURITY_CONFIG,
  ApiErrorCode 
} from './posts-api-config';
import { postsErrorHandler } from './posts-error-handler';
import {
  PostDto,
  CreatePostRequest,
  CreatePostWithStateRequest,
  UpdatePostRequest,
  PostListQuery,
  PagedPostResponse,
  AdvancedPublishRequest,
  SchedulePostRequest,
  PublishResponse,
  CancelScheduleResponse,
  AdvancedSearchRequest,
  PostStats,
  PopularTag,
  BulkActionRequest,
  BulkActionResponse,
  MediaUploadResponse,
  DuplicatePostRequest,
  ApiError,
  PostState,
  SupportedPlatform,
  SUPPORTED_PLATFORMS
} from '@/types/posts';

// Interface pour la configuration du service
export interface PostsApiServiceConfig {
  baseUrl?: string;
  timeout?: number;
  language?: 'fr' | 'en';
  onAuthError?: () => void;
  onRateLimit?: (retryAfter: number) => void;
}

// Classe principale du service API Posts
export class PostsApiService {
  private baseUrl: string;
  private timeout: number;
  private language: 'fr' | 'en';
  private onAuthError?: () => void;
  private onRateLimit?: (retryAfter: number) => void;
  private abortController: AbortController | null = null;

  constructor(config: PostsApiServiceConfig = {}) {
    this.baseUrl = config.baseUrl || POSTS_API_CONFIG.BASE_URL;
    this.timeout = config.timeout || POSTS_API_CONFIG.TIMEOUTS.DEFAULT;
    this.language = config.language || 'fr';
    this.onAuthError = config.onAuthError;
    this.onRateLimit = config.onRateLimit;
    
    // Configurer le gestionnaire d'erreurs
    postsErrorHandler.setLanguage(this.language);
  }

  /**
   * Obtient le token d'authentification
   */
  private getAuthToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('authToken') || 
             localStorage.getItem('__Host-access_token') ||
             sessionStorage.getItem('authToken');
    }
    return null;
  }

  /**
   * Crée les headers de base pour les requêtes
   */
  private createHeaders(contentType?: string): HeadersInit {
    const token = this.getAuthToken();
    const headers: HeadersInit = {
      ...SECURITY_CONFIG.SECURITY_HEADERS,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (contentType) {
      headers['Content-Type'] = contentType;
    }

    return headers;
  }

  /**
   * Effectue une requête HTTP avec gestion des erreurs
   */
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    timeout?: number
  ): Promise<T> {
    // Utiliser la configuration la plus récente à chaque requête
    const currentBaseUrl = POSTS_API_CONFIG.BASE_URL;
    const url = `${currentBaseUrl}${endpoint}`;
    const requestTimeout = timeout || this.timeout;

    console.log(`[PostsApiService] Requête vers: ${url}`);

    // Créer un AbortController pour le timeout
    this.abortController = new AbortController();
    const timeoutId = setTimeout(() => {
      this.abortController?.abort();
    }, requestTimeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: this.abortController.signal,
        headers: {
          ...this.createHeaders(options.body instanceof FormData ? undefined : 'application/json'),
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      // Gérer les codes de statut HTTP
      if (response.status === 401) {
        this.onAuthError?.();
        throw new Error('Authentification requise');
      }

      if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After');
        const retryAfterSeconds = retryAfter ? parseInt(retryAfter) : 60;
        this.onRateLimit?.(retryAfterSeconds);
        throw new Error('Limite de requêtes dépassée');
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      // Gérer les réponses sans contenu
      if (response.status === 204) {
        return {} as T;
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Délai d\'attente dépassé');
      }
      
      throw error;
    }
  }

  // ===== CRUD STANDARD =====

  /**
   * Crée un nouveau post
   */
  async createPost(request: CreatePostRequest): Promise<PostDto> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la création du post'),
      () => this.makeRequest<PostDto>(POSTS_API_CONFIG.ENDPOINTS.POSTS, {
        method: 'POST',
        body: JSON.stringify(request),
      })
    );
  }

  /**
   * Crée un post avec état spécifique
   */
  async createPostWithState(request: CreatePostWithStateRequest): Promise<PostDto> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la création du post avec état'),
      () => this.makeRequest<PostDto>(POSTS_API_CONFIG.ENDPOINTS.CREATE_WITH_STATE, {
        method: 'POST',
        body: JSON.stringify(request),
      })
    );
  }

  /**
   * Récupère un post par ID
   */
  async getPost(id: string): Promise<PostDto> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la récupération du post'),
      () => this.makeRequest<PostDto>(`${POSTS_API_CONFIG.ENDPOINTS.POSTS}/${id}`)
    );
  }

  /**
   * Liste tous les posts avec pagination et filtres
   */
  async getPosts(query: PostListQuery = {}): Promise<PagedPostResponse> {
    const params = new URLSearchParams();
    
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });

    const endpoint = `${POSTS_API_CONFIG.ENDPOINTS.POSTS}?${params.toString()}`;
    
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la récupération des posts'),
      () => this.makeRequest<PagedPostResponse>(endpoint)
    );
  }

  /**
   * Met à jour un post
   */
  async updatePost(id: string, request: UpdatePostRequest): Promise<PostDto> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la mise à jour du post'),
      () => this.makeRequest<PostDto>(`${POSTS_API_CONFIG.ENDPOINTS.POSTS}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(request),
      })
    );
  }

  /**
   * Supprime un post
   */
  async deletePost(id: string): Promise<void> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la suppression du post'),
      () => this.makeRequest<void>(`${POSTS_API_CONFIG.ENDPOINTS.POSTS}/${id}`, {
        method: 'DELETE',
      })
    );
  }

  /**
   * Duplique un post
   */
  async duplicatePost(id: string, request: DuplicatePostRequest = {}): Promise<PostDto> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la duplication du post'),
      () => this.makeRequest<PostDto>(`${POSTS_API_CONFIG.ENDPOINTS.DUPLICATE.replace('{id}', id)}`, {
        method: 'POST',
        body: JSON.stringify(request),
      })
    );
  }

  // ===== PUBLICATION ET PROGRAMMATION =====

  /**
   * Publie un post immédiatement
   */
  async publishPost(id: string): Promise<PublishResponse> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la publication du post'),
      () => this.makeRequest<PublishResponse>(`${POSTS_API_CONFIG.ENDPOINTS.PUBLISH.replace('{id}', id)}`, {
        method: 'POST',
      })
    );
  }

  /**
   * Publication avancée
   */
  async advancedPublish(id: string, request: AdvancedPublishRequest): Promise<PublishResponse> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la publication avancée'),
      () => this.makeRequest<PublishResponse>(`${POSTS_API_CONFIG.ENDPOINTS.ADVANCED_PUBLISH.replace('{id}', id)}`, {
        method: 'POST',
        body: JSON.stringify(request),
      })
    );
  }

  /**
   * Programme un post
   */
  async schedulePost(id: string, request: SchedulePostRequest): Promise<PostDto> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la programmation du post'),
      () => this.makeRequest<PostDto>(`${POSTS_API_CONFIG.ENDPOINTS.SCHEDULE.replace('{id}', id)}`, {
        method: 'POST',
        body: JSON.stringify(request),
      })
    );
  }

  /**
   * Annule la programmation d'un post
   */
  async cancelSchedule(id: string): Promise<CancelScheduleResponse> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de l\'annulation de la programmation'),
      () => this.makeRequest<CancelScheduleResponse>(`${POSTS_API_CONFIG.ENDPOINTS.CANCEL_SCHEDULE.replace('{id}', id)}`, {
        method: 'POST',
      })
    );
  }

  // ===== RECHERCHE ET FILTRAGE =====

  /**
   * Recherche avancée
   */
  async searchPosts(request: AdvancedSearchRequest, page = 1, pageSize = 10): Promise<PagedPostResponse> {
    const searchRequest = {
      ...request,
      page,
      pageSize,
    };

    return postsErrorHandler.handleError(
      new Error('Erreur lors de la recherche'),
      () => this.makeRequest<PagedPostResponse>(POSTS_API_CONFIG.ENDPOINTS.SEARCH, {
        method: 'POST',
        body: JSON.stringify(searchRequest),
      })
    );
  }

  /**
   * Posts en échec
   */
  async getFailedPosts(page = 1, pageSize = 10): Promise<PagedPostResponse> {
    const params = new URLSearchParams({ page: page.toString(), pageSize: pageSize.toString() });
    
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la récupération des posts en échec'),
      () => this.makeRequest<PagedPostResponse>(`${POSTS_API_CONFIG.ENDPOINTS.FAILED}?${params.toString()}`)
    );
  }

  /**
   * Posts programmés
   */
  async getScheduledPosts(page = 1, pageSize = 10): Promise<PagedPostResponse> {
    const params = new URLSearchParams({ page: page.toString(), pageSize: pageSize.toString() });
    
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la récupération des posts programmés'),
      () => this.makeRequest<PagedPostResponse>(`${POSTS_API_CONFIG.ENDPOINTS.SCHEDULED}?${params.toString()}`)
    );
  }

  /**
   * Posts par plage de dates
   */
  async getPostsByDateRange(startDate: string, endDate: string, page = 1, pageSize = 10): Promise<PagedPostResponse> {
    const params = new URLSearchParams({
      startDate,
      endDate,
      page: page.toString(),
      pageSize: pageSize.toString(),
    });
    
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la récupération des posts par plage de dates'),
      () => this.makeRequest<PagedPostResponse>(`${POSTS_API_CONFIG.ENDPOINTS.DATE_RANGE}?${params.toString()}`)
    );
  }

  /**
   * Posts par tag
   */
  async getPostsByTag(tag: string, limit = 50): Promise<PostDto[]> {
    const params = new URLSearchParams({ limit: limit.toString() });
    
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la récupération des posts par tag'),
      () => this.makeRequest<PostDto[]>(`${POSTS_API_CONFIG.ENDPOINTS.BY_TAG.replace('{tag}', tag)}?${params.toString()}`)
    );
  }

  // ===== STATISTIQUES =====

  /**
   * Statistiques des posts
   */
  async getPostStats(startDate?: string, endDate?: string): Promise<PostStats> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const endpoint = `${POSTS_API_CONFIG.ENDPOINTS.STATS}?${params.toString()}`;
    
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la récupération des statistiques'),
      () => this.makeRequest<PostStats>(endpoint)
    );
  }

  /**
   * Tags populaires
   */
  async getPopularTags(limit = 20): Promise<PopularTag[]> {
    const params = new URLSearchParams({ limit: limit.toString() });
    
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la récupération des tags populaires'),
      () => this.makeRequest<PopularTag[]>(`${POSTS_API_CONFIG.ENDPOINTS.POPULAR_TAGS}?${params.toString()}`)
    );
  }

  // ===== ACTIONS EN LOT =====

  /**
   * Actions en lot standard
   */
  async bulkAction(request: BulkActionRequest): Promise<BulkActionResponse> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de l\'action en lot'),
      () => this.makeRequest<BulkActionResponse>(POSTS_API_CONFIG.ENDPOINTS.BULK_ACTIONS, {
        method: 'POST',
        body: JSON.stringify(request),
      }, POSTS_API_CONFIG.TIMEOUTS.BULK_ACTION)
    );
  }

  /**
   * Actions en lot sécurisées
   */
  async secureBulkAction(request: BulkActionRequest): Promise<BulkActionResponse> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de l\'action en lot sécurisée'),
      () => this.makeRequest<BulkActionResponse>(POSTS_API_CONFIG.ENDPOINTS.SECURE_BULK_ACTIONS, {
        method: 'POST',
        body: JSON.stringify(request),
      }, POSTS_API_CONFIG.TIMEOUTS.BULK_ACTION)
    );
  }

  // ===== GESTION DES MÉDIAS =====

  /**
   * Upload de médias
   */
  async uploadMedia(postId: string, files: File[]): Promise<MediaUploadResponse> {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    return postsErrorHandler.handleError(
      new Error('Erreur lors de l\'upload des médias'),
      () => this.makeRequest<MediaUploadResponse>(`${POSTS_API_CONFIG.ENDPOINTS.MEDIA.replace('{id}', postId)}`, {
        method: 'POST',
        body: formData,
      }, POSTS_API_CONFIG.TIMEOUTS.UPLOAD)
    );
  }

  /**
   * Supprime un média
   */
  async deleteMedia(postId: string, mediaId: string): Promise<void> {
    return postsErrorHandler.handleError(
      new Error('Erreur lors de la suppression du média'),
      () => this.makeRequest<void>(`${POSTS_API_CONFIG.ENDPOINTS.MEDIA.replace('{id}', postId)}/${mediaId}`, {
        method: 'DELETE',
      })
    );
  }

  // ===== UTILITAIRES =====

  /**
   * Valide les plateformes supportées
   */
  validatePlatforms(platforms: string[]): boolean {
    return platforms.every(platform => SUPPORTED_PLATFORMS.includes(platform as SupportedPlatform));
  }

  /**
   * Annule la requête en cours
   */
  cancelRequest(): void {
    this.abortController?.abort()
  }

  /**
   * Nettoie les ressources
   */
  cleanup(): void {
    this.cancelRequest();
    postsErrorHandler.cleanup()
  }
}

// Instance singleton par défaut
export const postsApiService = new PostsApiService()
