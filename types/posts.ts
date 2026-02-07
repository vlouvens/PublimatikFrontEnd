// Types de base pour les posts
export type PostState = 'Draft' | 'Scheduled' | 'Published' | 'Failed';

export interface MediaFile {
  fileName: string;
  url: string;
  fileType: string; // MIME type
  fileSize: number; // En bytes
}

export interface MediaFileDto extends MediaFile {
  id: string;
  uploadedAt: string;
}

// Requêtes de création et mise à jour
export interface CreatePostRequest {
  content: string;
  title?: string;
  platforms: string[];
  tags?: string[];
  scheduledFor?: string; // ISO 8601 DateTime
  mediaFiles?: MediaFile[];
  priority?: number; // Default: 1
  requiresApproval?: boolean; // Default: false
}

export interface CreatePostWithStateRequest extends CreatePostRequest {
  state: PostState;
}

export interface UpdatePostRequest {
  content?: string;
  title?: string;
  platforms?: string[];
  tags?: string[];
  priority?: number;
  requiresApproval?: boolean;
}

// Réponses de l'API
export interface PostDto {
  id: string; // GUID
  content: string;
  title?: string;
  state: PostState;
  platforms: string[];
  mediaFiles: MediaFileDto[];
  tags: string[];
  priority: number;
  requiresApproval: boolean;
  createdAt: string; // ISO 8601 DateTime
  updatedAt: string;
  scheduledFor?: string;
  publishedAt?: string;
  createdBy: string; // User ID
}

// Pagination et filtres
export interface PostListQuery {
  page?: number; // Default: 1
  pageSize?: number; // Default: 10, Max: 100
  status?: PostState;
  platform?: string;
  startDate?: string; // ISO 8601 DateTime
  endDate?: string; // ISO 8601 DateTime
  search?: string;
  sortBy?: 'created' | 'updated' | 'title' | 'priority';
  sortDirection?: 'asc' | 'desc';
}

export interface PagedPostResponse {
  data: PostDto[];
  pagination: {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

// Actions de publication et programmation
export interface AdvancedPublishRequest {
  platforms: string[];
  customMessage?: string;
  publishImmediately?: boolean; // Default: true
}

export interface SchedulePostRequest {
  scheduledFor: string; // ISO 8601 DateTime (requis)
  targetPlatforms?: string[]; // Si null, utilise les plateformes du post
}

export interface PublishResponse {
  success: boolean;
  publishedAt: string;
  platforms: string[];
  errors?: PlatformError[];
}

export interface PlatformError {
  platform: string;
  error: string;
  code?: string;
}

export interface CancelScheduleResponse {
  success: boolean;
  message: string;
}

// Recherche avancée
export interface AdvancedSearchRequest {
  search?: string;
  status?: PostState;
  platform?: string;
  startDate?: string; // ISO 8601 DateTime
  endDate?: string; // ISO 8601 DateTime
  tags?: string[];
  sortBy?: string;
  sortDirection?: string;
}

// Statistiques
export interface PostStats {
  totalPosts: number;
  publishedPosts: number;
  scheduledPosts: number;
  draftPosts: number;
  failedPosts: number;
  platformStats: PlatformStats[];
  dateRange: {
    startDate: string;
    endDate: string;
  };
}

export interface PlatformStats {
  platform: string;
  totalPosts: number;
  publishedPosts: number;
  failedPosts: number;
}

export interface PopularTag {
  tag: string;
  count: number;
  percentage: number;
}

// Actions en lot
export type BulkActionType = 'publish' | 'schedule' | 'delete' | 'archive';

export interface BulkActionRequest {
  action: BulkActionType;
  postIds: string[]; // Array de GUIDs (requis)
  scheduledFor?: string; // Pour action "schedule"
  parameters?: Record<string, any>; // Paramètres additionnels
}

export interface BulkActionResponse {
  successfulIds: string[];
  failedOperations: BulkActionError[];
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
}

export interface BulkActionError {
  postId: string;
  error: string;
  code?: string;
}

// Upload de médias
export interface MediaUploadResponse {
  uploadedFiles: MediaFileDto[];
  errors?: string[];
}

// Duplication
export interface DuplicatePostRequest {
  newTitle?: string;
  preserveScheduling?: boolean; // Default: false
}

// Gestion des erreurs
export interface ApiError {
  message: string;
  code?: string;
  details?: any;
  timestamp: string;
}

// Configuration des plateformes
export const SUPPORTED_PLATFORMS = [
  'Facebook',
  'Twitter', 
  'LinkedIn',
  'Instagram'
] as const;

export type SupportedPlatform = typeof SUPPORTED_PLATFORMS[number];

// Validation des posts
export interface PostValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// Événements de posts
export interface PostEvent {
  type: 'created' | 'updated' | 'deleted' | 'published' | 'scheduled' | 'failed';
  postId: string;
  timestamp: string;
  userId: string;
  details?: any;
}
