import { z } from 'zod';
import { SECURITY_CONFIG } from './posts-api-config';
import { SUPPORTED_PLATFORMS } from '@/types/posts';

// Schémas de validation Zod pour les posts

// Validation des plateformes
const platformSchema = z.enum(SUPPORTED_PLATFORMS as [string, ...string[]]);

// Validation des tags
const tagSchema = z.string()
  .min(1, 'Le tag ne peut pas être vide')
  .max(SECURITY_CONFIG.SANITIZATION.MAX_TAG_LENGTH, `Le tag ne peut pas dépasser ${SECURITY_CONFIG.SANITIZATION.MAX_TAG_LENGTH} caractères`)
  .regex(/^[a-zA-Z0-9\s\-_]+$/, 'Le tag ne peut contenir que des lettres, chiffres, espaces, tirets et underscores');

// Validation des fichiers médias
const mediaFileSchema = z.object({
  fileName: z.string()
    .min(1, 'Le nom du fichier est requis')
    .max(255, 'Le nom du fichier est trop long'),
  url: z.string().url('URL invalide'),
  fileType: z.string().regex(/^[a-zA-Z0-9]+\/[a-zA-Z0-9\-\.]+$/, 'Type MIME invalide'),
  fileSize: z.number()
    .min(1, 'La taille du fichier doit être positive')
    .max(SECURITY_CONFIG.SANITIZATION.MAX_FILE_SIZE, `La taille du fichier ne peut pas dépasser ${SECURITY_CONFIG.SANITIZATION.MAX_FILE_SIZE / (1024 * 1024)}MB`),
});

// Schéma de base pour la création de posts
const basePostSchema = z.object({
  content: z.string()
    .min(1, 'Le contenu est requis')
    .max(SECURITY_CONFIG.SANITIZATION.MAX_CONTENT_LENGTH, `Le contenu ne peut pas dépasser ${SECURITY_CONFIG.SANITIZATION.MAX_CONTENT_LENGTH / 1024}KB`),
  title: z.string()
    .max(SECURITY_CONFIG.SANITIZATION.MAX_TITLE_LENGTH, `Le titre ne peut pas dépasser ${SECURITY_CONFIG.SANITIZATION.MAX_TITLE_LENGTH} caractères`)
    .optional(),
  platforms: z.array(platformSchema)
    .min(1, 'Au moins une plateforme est requise')
    .max(SUPPORTED_PLATFORMS.length, `Maximum ${SUPPORTED_PLATFORMS.length} plateformes autorisées`),
  tags: z.array(tagSchema)
    .max(SECURITY_CONFIG.SANITIZATION.MAX_TAGS_COUNT, `Maximum ${SECURITY_CONFIG.SANITIZATION.MAX_TAGS_COUNT} tags autorisés`)
    .optional(),
  priority: z.number()
    .int('La priorité doit être un entier')
    .min(1, 'La priorité minimale est 1')
    .max(5, 'La priorité maximale est 5')
    .optional(),
  requiresApproval: z.boolean().optional(),
});

// Schéma pour la création de posts
export const createPostSchema = basePostSchema.extend({
  scheduledFor: z.string()
    .datetime('Format de date invalide (ISO 8601 requis)')
    .refine((date) => new Date(date) > new Date(), 'La date de programmation doit être dans le futur')
    .optional(),
  mediaFiles: z.array(mediaFileSchema).optional(),
});

// Schéma pour la création de posts avec état
export const createPostWithStateSchema = basePostSchema.extend({
  state: z.enum(['Draft', 'Scheduled', 'Published', 'Failed']),
  scheduledFor: z.string()
    .datetime('Format de date invalide (ISO 8601 requis)')
    .refine((date) => {
      const scheduledDate = new Date(date);
      const now = new Date();
      return scheduledDate > now;
    }, 'La date de programmation doit être dans le futur')
    .optional(),
  mediaFiles: z.array(mediaFileSchema).optional(),
});

// Schéma pour la mise à jour de posts
export const updatePostSchema = z.object({
  content: z.string()
    .min(1, 'Le contenu est requis')
    .max(SECURITY_CONFIG.SANITIZATION.MAX_CONTENT_LENGTH, `Le contenu ne peut pas dépasser ${SECURITY_CONFIG.SANITIZATION.MAX_CONTENT_LENGTH / 1024}KB`)
    .optional(),
  title: z.string()
    .max(SECURITY_CONFIG.SANITIZATION.MAX_TITLE_LENGTH, `Le titre ne peut pas dépasser ${SECURITY_CONFIG.SANITIZATION.MAX_TITLE_LENGTH} caractères`)
    .optional(),
  platforms: z.array(platformSchema)
    .min(1, 'Au moins une plateforme est requise')
    .max(SUPPORTED_PLATFORMS.length, `Maximum ${SUPPORTED_PLATFORMS.length} plateformes autorisées`)
    .optional(),
  tags: z.array(tagSchema)
    .max(SECURITY_CONFIG.SANITIZATION.MAX_TAGS_COUNT, `Maximum ${SECURITY_CONFIG.SANITIZATION.MAX_TAGS_COUNT} tags autorisés`)
    .optional(),
  priority: z.number()
    .int('La priorité doit être un entier')
    .min(1, 'La priorité minimale est 1')
    .max(5, 'La priorité maximale est 5')
    .optional(),
  requiresApproval: z.boolean().optional(),
});

// Schéma pour la programmation de posts
export const schedulePostSchema = z.object({
  scheduledFor: z.string()
    .datetime('Format de date invalide (ISO 8601 requis)')
    .refine((date) => new Date(date) > new Date(), 'La date de programmation doit être dans le futur'),
  targetPlatforms: z.array(platformSchema).optional(),
});

// Schéma pour la publication avancée
export const advancedPublishSchema = z.object({
  platforms: z.array(platformSchema)
    .min(1, 'Au moins une plateforme est requise'),
  customMessage: z.string()
    .max(500, 'Le message personnalisé ne peut pas dépasser 500 caractères')
    .optional(),
  publishImmediately: z.boolean().optional(),
});

// Schéma pour la recherche avancée
export const advancedSearchSchema = z.object({
  search: z.string().max(100, 'Le terme de recherche est trop long').optional(),
  status: z.enum(['Draft', 'Scheduled', 'Published', 'Failed']).optional(),
  platform: z.string().optional(),
  startDate: z.string().datetime('Format de date invalide').optional(),
  endDate: z.string().datetime('Format de date invalide').optional(),
  tags: z.array(z.string()).optional(),
  sortBy: z.string().optional(),
  sortDirection: z.enum(['asc', 'desc']).optional(),
});

// Schéma pour les actions en lot
export const bulkActionSchema = z.object({
  action: z.enum(['publish', 'schedule', 'delete', 'archive']),
  postIds: z.array(z.string().uuid('ID de post invalide'))
    .min(1, 'Au moins un ID de post est requis')
    .max(50, 'Maximum 50 posts par action en lot'),
  scheduledFor: z.string()
    .datetime('Format de date invalide')
    .refine((date) => new Date(date) > new Date(), 'La date de programmation doit être dans le futur')
    .optional(),
  parameters: z.record(z.any()).optional(),
});

// Schéma pour la duplication de posts
export const duplicatePostSchema = z.object({
  newTitle: z.string()
    .max(SECURITY_CONFIG.SANITIZATION.MAX_TITLE_LENGTH, `Le titre ne peut pas dépasser ${SECURITY_CONFIG.SANITIZATION.MAX_TITLE_LENGTH} caractères`)
    .optional(),
  preserveScheduling: z.boolean().optional(),
});

// Schéma pour les requêtes de pagination
export const paginationSchema = z.object({
  page: z.number().int().min(1, 'La page doit être un entier positif').optional(),
  pageSize: z.number()
    .int()
    .min(1, 'La taille de page doit être un entier positif')
    .max(100, 'La taille de page maximale est 100')
    .optional(),
});

// Schéma pour les filtres de posts
export const postFiltersSchema = paginationSchema.extend({
  status: z.enum(['Draft', 'Scheduled', 'Published', 'Failed']).optional(),
  platform: z.string().optional(),
  startDate: z.string().datetime('Format de date invalide').optional(),
  endDate: z.string().datetime('Format de date invalide').optional(),
  search: z.string().max(100, 'Le terme de recherche est trop long').optional(),
  sortBy: z.enum(['created', 'updated', 'title', 'priority']).optional(),
  sortDirection: z.enum(['asc', 'desc']).optional(),
});

// Classe de validation des posts
export class PostsValidator {
  /**
   * Valide un post de création
   */
  static validateCreatePost(data: unknown) {
    return createPostSchema.safeParse(data);
  }

  /**
   * Valide un post de création avec état
   */
  static validateCreatePostWithState(data: unknown) {
    return createPostWithStateSchema.safeParse(data);
  }

  /**
   * Valide une mise à jour de post
   */
  static validateUpdatePost(data: unknown) {
    return updatePostSchema.safeParse(data);
  }

  /**
   * Valide la programmation d'un post
   */
  static validateSchedulePost(data: unknown) {
    return schedulePostSchema.safeParse(data);
  }

  /**
   * Valide la publication avancée
   */
  static validateAdvancedPublish(data: unknown) {
    return advancedPublishSchema.safeParse(data);
  }

  /**
   * Valide la recherche avancée
   */
  static validateAdvancedSearch(data: unknown) {
    return advancedSearchSchema.safeParse(data);
  }

  /**
   * Valide une action en lot
   */
  static validateBulkAction(data: unknown) {
    return bulkActionSchema.safeParse(data);
  }

  /**
   * Valide la duplication d'un post
   */
  static validateDuplicatePost(data: unknown) {
    return duplicatePostSchema.safeParse(data);
  }

  /**
   * Valide les filtres de posts
   */
  static validatePostFilters(data: unknown) {
    return postFiltersSchema.safeParse(data);
  }

  /**
   * Valide un ID de post (UUID)
   */
  static validatePostId(id: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  }

  /**
   * Valide un fichier média
   */
  static validateMediaFile(file: File): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Vérifier la taille
    if (file.size > SECURITY_CONFIG.SANITIZATION.MAX_FILE_SIZE) {
      errors.push(`Fichier trop volumineux (max ${SECURITY_CONFIG.SANITIZATION.MAX_FILE_SIZE / (1024 * 1024)}MB)`);
    }

    // Vérifier le type MIME
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/avi',
      'video/mov',
      'video/wmv',
    ];

    if (!allowedTypes.includes(file.type)) {
      errors.push('Type de fichier non supporté');
    }

    // Vérifier le nom du fichier
    if (file.name.length > 255) {
      errors.push('Nom de fichier trop long');
    }

    // Vérifier les caractères dangereux dans le nom
    const dangerousChars = /[<>:"/\\|?*]/;
    if (dangerousChars.test(file.name)) {
      errors.push('Nom de fichier contient des caractères interdits');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Sanitise le contenu d'un post
   */
  static sanitizeContent(content: string): string {
    return content
      .trim()
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Supprimer les scripts
      .replace(/javascript:/gi, '') // Supprimer les protocoles javascript
      .replace(/on\w+\s*=/gi, '') // Supprimer les attributs d'événements
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '') // Supprimer les iframes
      .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '') // Supprimer les objets
      .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, ''); // Supprimer les embeds
  }

  /**
   * Sanitise les tags
   */
  static sanitizeTags(tags: string[]): string[] {
    return tags
      .map(tag => tag.trim().toLowerCase())
      .filter(tag => tag.length > 0 && tag.length <= SECURITY_CONFIG.SANITIZATION.MAX_TAG_LENGTH)
      .filter(tag => /^[a-zA-Z0-9\s\-_]+$/.test(tag))
      .slice(0, SECURITY_CONFIG.SANITIZATION.MAX_TAGS_COUNT);
  }

  /**
   * Valide et sanitise un objet de création de post
   */
  static validateAndSanitizeCreatePost(data: unknown) {
    const validation = this.validateCreatePost(data);
    
    if (!validation.success) {
      return validation;
    }

    const sanitizedData = {
      ...validation.data,
      content: this.sanitizeContent(validation.data.content),
      tags: validation.data.tags ? this.sanitizeTags(validation.data.tags) : undefined,
    };

    return { success: true, data: sanitizedData };
  }

  /**
   * Valide et sanitise un objet de mise à jour de post
   */
  static validateAndSanitizeUpdatePost(data: unknown) {
    const validation = this.validateUpdatePost(data);
    
    if (!validation.success) {
      return validation;
    }

    const sanitizedData = {
      ...validation.data,
      content: validation.data.content ? this.sanitizeContent(validation.data.content) : undefined,
      tags: validation.data.tags ? this.sanitizeTags(validation.data.tags) : undefined,
    };

    return { success: true, data: sanitizedData };
  }
}

// Export des types inférés
export type CreatePostInput = z.infer<typeof createPostSchema>;
export type CreatePostWithStateInput = z.infer<typeof createPostWithStateSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
export type SchedulePostInput = z.infer<typeof schedulePostSchema>;
export type AdvancedPublishInput = z.infer<typeof advancedPublishSchema>;
export type AdvancedSearchInput = z.infer<typeof advancedSearchSchema>;
export type BulkActionInput = z.infer<typeof bulkActionSchema>;
export type DuplicatePostInput = z.infer<typeof duplicatePostSchema>;
export type PostFiltersInput = z.infer<typeof postFiltersSchema>;
