import { useState, useEffect, useCallback, useRef } from 'react';
import { useGlobalLocale } from './useGlobalLocale';
import { postsApiService, PostsApiServiceConfig } from '@/lib/posts-api-service';
import { postsFallbackService } from '@/lib/posts-fallback-service';
import {
  PostDto,
  CreatePostRequest,
  CreatePostWithStateRequest,
  UpdatePostRequest,
  PostListQuery,
  PagedPostResponse,
  AdvancedPublishRequest,
  SchedulePostRequest,
  BulkActionRequest,
  BulkActionResponse,
  PostStats,
  PopularTag,
  MediaUploadResponse,
  DuplicatePostRequest,
  ApiError,
  PostState,
} from '@/types/posts';

// Interface pour l'état du hook
interface UsePostsApiState {
  posts: PostDto[];
  currentPost: PostDto | null;
  loading: boolean;
  error: ApiError | null;
  pagination: {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  stats: PostStats | null;
  popularTags: PopularTag[];
}

// Interface pour les options du hook
interface UsePostsApiOptions {
  autoLoad?: boolean;
  initialPageSize?: number;
  onAuthError?: () => void;
  onRateLimit?: (retryAfter: number) => void;
}

// Hook principal pour l'API Posts
export function usePostsApi(options: UsePostsApiOptions = {}) {
  const { t } = useGlobalLocale();
  const {
    autoLoad = true,
    initialPageSize = 10,
    onAuthError,
    onRateLimit,
  } = options;

  // État local
  const [state, setState] = useState<UsePostsApiState>({
    posts: [],
    currentPost: null,
    loading: false,
    error: null,
    pagination: {
      currentPage: 1,
      pageSize: initialPageSize,
      totalItems: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    },
    stats: null,
    popularTags: [],
  });

  // Références pour éviter les fuites mémoire
  const abortControllerRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  // Configuration du service
  useEffect(() => {
    const config: PostsApiServiceConfig = {
      language: t('common.language', 'fr') as 'fr' | 'en',
      onAuthError: () => {
        setState(prev => ({ ...prev, error: { message: t('errors.unauthorized'), code: 'UNAUTHORIZED', timestamp: new Date().toISOString() } }));
        onAuthError?.();
      },
      onRateLimit: (retryAfter: number) => {
        setState(prev => ({ 
          ...prev, 
          error: { 
            message: t('errors.rateLimit', { retryAfter }), 
            code: 'RATE_LIMIT_EXCEEDED', 
            timestamp: new Date().toISOString() 
          } 
        }));
        onRateLimit?.(retryAfter);
      },
    };

    // Mettre à jour la configuration du service
    Object.assign(postsApiService, config);
  }, [t, onAuthError, onRateLimit]);

  // Nettoyage à la destruction du composant
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Fonction utilitaire pour mettre à jour l'état de manière sûre
  const safeSetState = useCallback((updater: (prev: UsePostsApiState) => UsePostsApiState) => {
    if (mountedRef.current) {
      setState(updater);
    }
  }, []);

  // Fonction utilitaire pour gérer les erreurs
  const handleError = useCallback((error: any, operation: string) => {
    console.error(`[usePostsApi] Erreur lors de ${operation}:`, error);
    
    const apiError: ApiError = {
      message: error.message || t('errors.unknown'),
      code: error.code || 'UNKNOWN_ERROR',
      details: error.details || null,
      timestamp: new Date().toISOString(),
    };

    // Gestion spéciale des erreurs d'authentification
    if (error.message === 'Authentification requise' || 
        error.code === 'UNAUTHORIZED' || 
        error.status === 401) {
      console.log('[usePostsApi] Erreur d\'authentification détectée, arrêt du loading pour permettre le fallback');
      safeSetState(prev => ({ 
        ...prev, 
        error: apiError, 
        loading: false,
        posts: [] // Vider les posts pour permettre le fallback
      }));
    } else {
      safeSetState(prev => ({ ...prev, error: apiError, loading: false }));
    }
  }, [safeSetState, t]);

  // Fonction utilitaire pour nettoyer les erreurs
  const clearError = useCallback(() => {
    safeSetState(prev => ({ ...prev, error: null }));
  }, [safeSetState]);

  // ===== CRUD STANDARD =====

  /**
   * Charge les posts avec pagination et filtres
   */
  const loadPosts = useCallback(async (query: PostListQuery = {}) => {
    try {
      safeSetState(prev => ({ ...prev, loading: true, error: null }));

      // Annuler la requête précédente si elle existe
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      const response = await postsApiService.getPosts(query);

      if (mountedRef.current) {
        safeSetState(prev => ({
          ...prev,
          posts: response.data,
          pagination: response.pagination,
          loading: false,
          error: null,
        }));
      }
    } catch (error) {
      if (mountedRef.current) {
        console.log('[usePostsApi] Erreur lors du chargement des posts:', error);
        
        // Gestion spéciale des erreurs d'authentification
        const errorMessage = error instanceof Error ? error.message : String(error);
        const errorCode = (error as any)?.code;
        const errorStatus = (error as any)?.status;
        
        if (errorMessage === 'Authentification requise' || 
            errorCode === 'UNAUTHORIZED' || 
            errorStatus === 401) {
          console.log('[usePostsApi] Erreur d\'authentification, arrêt du loading pour permettre le fallback');
          safeSetState(prev => ({ 
            ...prev, 
            loading: false, 
            error: null, // Pas d'erreur pour permettre le fallback
            posts: [] 
          }));
        } else {
          handleError(error, 'chargement des posts');
        }
      }
    }
  }, [safeSetState, handleError]);

  /**
   * Charge un post spécifique par ID
   */
  const loadPost = useCallback(async (id: string) => {
    try {
      safeSetState(prev => ({ ...prev, loading: true, error: null }));
      
      const post = await postsApiService.getPost(id);
      
      if (mountedRef.current) {
        safeSetState(prev => ({
          ...prev,
          currentPost: post,
          loading: false,
          error: null,
        }));
      }
    } catch (error) {
      if (mountedRef.current) {
        handleError(error, 'chargement du post');
      }
    }
  }, [safeSetState, handleError]);

  /**
   * Crée un nouveau post
   */
  const createPost = useCallback(async (request: CreatePostRequest): Promise<PostDto | null> => {
    try {
      safeSetState(prev => ({ ...prev, loading: true, error: null }));
      
      const newPost = await postsApiService.createPost(request);
      
      if (mountedRef.current) {
        safeSetState(prev => ({
          ...prev,
          posts: [newPost, ...prev.posts],
          currentPost: newPost,
          loading: false,
          error: null,
        }));
      }
      
      return newPost;
    } catch (error) {
      if (mountedRef.current) {
        handleError(error, 'création du post');
      }
      return null;
    }
  }, [safeSetState, handleError]);

  /**
   * Crée un post avec état spécifique
   */
  const createPostWithState = useCallback(async (request: CreatePostWithStateRequest): Promise<PostDto | null> => {
    try {
      safeSetState(prev => ({ ...prev, loading: true, error: null }));
      
      const newPost = await postsApiService.createPostWithState(request);
      
      if (mountedRef.current) {
        safeSetState(prev => ({
          ...prev,
          posts: [newPost, ...prev.posts],
          currentPost: newPost,
          loading: false,
          error: null,
        }));
      }
      
      return newPost;
    } catch (error) {
      if (mountedRef.current) {
        handleError(error, 'création du post avec état');
      }
      return null;
    }
  }, [safeSetState, handleError]);

  /**
   * Met à jour un post
   */
  const updatePost = useCallback(async (id: string, request: UpdatePostRequest): Promise<PostDto | null> => {
    try {
      safeSetState(prev => ({ ...prev, loading: true, error: null }));
      
      const updatedPost = await postsApiService.updatePost(id, request);
      
      if (mountedRef.current) {
        safeSetState(prev => ({
          ...prev,
          posts: prev.posts.map(post => post.id === id ? updatedPost : post),
          currentPost: prev.currentPost?.id === id ? updatedPost : prev.currentPost,
          loading: false,
          error: null,
        }));
      }
      
      return updatedPost;
    } catch (error) {
      if (mountedRef.current) {
        handleError(error, 'mise à jour du post');
      }
      return null;
    }
  }, [safeSetState, handleError]);

  /**
   * Supprime un post
   */
  const deletePost = useCallback(async (id: string): Promise<boolean> => {
    try {
      safeSetState(prev => ({ ...prev, loading: true, error: null }));
      
      await postsApiService.deletePost(id);
      
      if (mountedRef.current) {
        safeSetState(prev => ({
          ...prev,
          posts: prev.posts.filter(post => post.id !== id),
          currentPost: prev.currentPost?.id === id ? null : prev.currentPost,
          loading: false,
          error: null,
        }));
      }
      
      return true;
    } catch (error) {
      if (mountedRef.current) {
        handleError(error, 'suppression du post');
      }
      return false;
    }
  }, [safeSetState, handleError]);

  /**
   * Duplique un post
   */
  const duplicatePost = useCallback(async (id: string, request: DuplicatePostRequest = {}): Promise<PostDto | null> => {
    try {
      safeSetState(prev => ({ ...prev, loading: true, error: null }));
      
      const duplicatedPost = await postsApiService.duplicatePost(id, request);
      
      if (mountedRef.current) {
        safeSetState(prev => ({
          ...prev,
          posts: [duplicatedPost, ...prev.posts],
          currentPost: duplicatedPost,
          loading: false,
          error: null,
        }));
      }
      
      return duplicatedPost;
    } catch (error) {
      if (mountedRef.current) {
        handleError(error, 'duplication du post');
      }
      return null;
    }
  }, [safeSetState, handleError]);

  // ===== PUBLICATION ET PROGRAMMATION =====

  /**
   * Publie un post immédiatement
   */
  const publishPost = useCallback(async (id: string): Promise<boolean> => {
    try {
      safeSetState(prev => ({ ...prev, loading: true, error: null }));
      
      await postsApiService.publishPost(id);
      
      // Mettre à jour le statut du post
      if (mountedRef.current) {
        safeSetState(prev => ({
          ...prev,
          posts: prev.posts.map(post => 
            post.id === id ? { ...post, state: 'Published' as PostState } : post
          ),
          currentPost: prev.currentPost?.id === id 
            ? { ...prev.currentPost, state: 'Published' as PostState }
            : prev.currentPost,
          loading: false,
          error: null,
        }));
      }
      
      return true;
    } catch (error) {
      if (mountedRef.current) {
        handleError(error, 'publication du post');
      }
      return false;
    }
  }, [safeSetState, handleError]);

  /**
   * Programme un post
   */
  const schedulePost = useCallback(async (id: string, request: SchedulePostRequest): Promise<PostDto | null> => {
    try {
      safeSetState(prev => ({ ...prev, loading: true, error: null }));
      
      const scheduledPost = await postsApiService.schedulePost(id, request);
      
      if (mountedRef.current) {
        safeSetState(prev => ({
          ...prev,
          posts: prev.posts.map(post => post.id === id ? scheduledPost : post),
          currentPost: prev.currentPost?.id === id ? scheduledPost : prev.currentPost,
          loading: false,
          error: null,
        }));
      }
      
      return scheduledPost;
    } catch (error) {
      if (mountedRef.current) {
        handleError(error, 'programmation du post');
      }
      return null;
    }
  }, [safeSetState, handleError]);

  // ===== ACTIONS EN LOT =====

  /**
   * Actions en lot
   */
  const bulkAction = useCallback(async (request: BulkActionRequest): Promise<BulkActionResponse | null> => {
    try {
      safeSetState(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await postsApiService.bulkAction(request);
      
      // Recharger les posts après l'action en lot
      if (mountedRef.current) {
        await loadPosts({
          page: state.pagination.currentPage,
          pageSize: state.pagination.pageSize,
        });
      }
      
      return response;
    } catch (error) {
      if (mountedRef.current) {
        handleError(error, 'action en lot');
      }
      return null;
    }
  }, [safeSetState, handleError, loadPosts, state.pagination.currentPage, state.pagination.pageSize]);

  // ===== STATISTIQUES =====

  /**
   * Charge les statistiques des posts
   */
  const loadStats = useCallback(async (startDate?: string, endDate?: string) => {
    try {
      const stats = await postsApiService.getPostStats(startDate, endDate);
      
      if (mountedRef.current) {
        safeSetState(prev => ({ ...prev, stats }));
      }
    } catch (error) {
      if (mountedRef.current) {
        handleError(error, 'chargement des statistiques');
      }
    }
  }, [safeSetState, handleError]);

  /**
   * Charge les tags populaires
   */
  const loadPopularTags = useCallback(async (limit = 20) => {
    try {
      const tags = await postsApiService.getPopularTags(limit);
      
      if (mountedRef.current) {
        safeSetState(prev => ({ ...prev, popularTags: tags }));
      }
    } catch (error) {
      if (mountedRef.current) {
        handleError(error, 'chargement des tags populaires');
      }
    }
  }, [safeSetState, handleError]);

  // ===== GESTION DES MÉDIAS =====

  /**
   * Upload de médias
   */
  const uploadMedia = useCallback(async (postId: string, files: File[]): Promise<MediaUploadResponse | null> => {
    try {
      const response = await postsApiService.uploadMedia(postId, files);
      
      // Mettre à jour le post avec les nouveaux médias
      if (mountedRef.current) {
        await loadPost(postId);
      }
      
      return response;
    } catch (error) {
      if (mountedRef.current) {
        handleError(error, 'upload des médias');
      }
      return null;
    }
  }, [handleError, loadPost]);

  // ===== UTILITAIRES =====

  /**
   * Change la page
   */
  const changePage = useCallback((page: number) => {
    safeSetState(prev => ({ ...prev, pagination: { ...prev.pagination, currentPage: page } }));
    loadPosts({ page, pageSize: state.pagination.pageSize });
  }, [safeSetState, loadPosts, state.pagination.pageSize]);

  /**
   * Change la taille de page
   */
  const changePageSize = useCallback((pageSize: number) => {
    safeSetState(prev => ({ 
      ...prev, 
      pagination: { ...prev.pagination, pageSize, currentPage: 1 } 
    }));
    loadPosts({ page: 1, pageSize });
  }, [safeSetState, loadPosts]);

  /**
   * Filtre les posts
   */
  const filterPosts = useCallback((filters: PostListQuery) => {
    safeSetState(prev => ({ ...prev, pagination: { ...prev.pagination, currentPage: 1 } }));
    loadPosts({ ...filters, page: 1, pageSize: state.pagination.pageSize });
  }, [safeSetState, loadPosts, state.pagination.pageSize]);

  /**
   * Recherche de posts
   */
  const searchPosts = useCallback((searchTerm: string) => {
    if (searchTerm.trim()) {
      filterPosts({ search: searchTerm.trim() });
    } else {
      loadPosts();
    }
  }, [filterPosts, loadPosts]);

  // Chargement automatique au montage
  useEffect(() => {
    if (autoLoad) {
      loadPosts();
      loadStats();
      loadPopularTags();
    }
  }, [autoLoad, loadPosts, loadStats, loadPopularTags]);

  return {
    // État
    ...state,
    
    // Actions CRUD
    loadPosts,
    loadPost,
    createPost,
    createPostWithState,
    updatePost,
    deletePost,
    duplicatePost,
    
    // Actions de publication
    publishPost,
    schedulePost,
    
    // Actions en lot
    bulkAction,
    
    // Statistiques
    loadStats,
    loadPopularTags,
    
    // Médias
    uploadMedia,
    
    // Utilitaires
    changePage,
    changePageSize,
    filterPosts,
    searchPosts,
    clearError,
    
    // Réinitialisation
    reset: () => {
      safeSetState({
        posts: [],
        currentPost: null,
        loading: false,
        error: null,
        pagination: {
          currentPage: 1,
          pageSize: initialPageSize,
          totalItems: 0,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        },
        stats: null,
        popularTags: [],
      });
    },
  };
}
