import { z } from 'zod'

// Schémas de validation pour les posts
export const postSchema = z.object({
  title: z
    .string()
    .min(1, 'Le titre est requis')
    .max(100, 'Le titre ne peut pas dépasser 100 caractères'),
  content: z
    .string()
    .min(10, 'Le contenu doit contenir au moins 10 caractères')
    .max(5000, 'Le contenu ne peut pas dépasser 5000 caractères'),
  scheduledAt: z.date({
    required_error: 'La date de publication est requise',
    invalid_type_error: 'Format de date invalide',
  }),
  status: z
    .enum(['DRAFT', 'SCHEDULED', 'PUBLISHED', 'FAILED', 'ARCHIVED'])
    .default('DRAFT'),
  platforms: z
    .array(z.string())
    .min(1, 'Sélectionnez au moins une plateforme')
    .max(10, 'Maximum 10 plateformes autorisées'),
  tags: z.array(z.string()).max(20, 'Maximum 20 tags autorisés').optional(),
})

// Schéma pour la création d'un post
export const createPostSchema = postSchema.omit({
  status: true,
})

// Schéma pour la mise à jour d'un post
export const updatePostSchema = postSchema.partial()

// Schémas de validation pour l'authentification
export const loginSchema = z.object({
  email: z
    .string()
    .email("Format d'email invalide")
    .min(1, "L'email est requis"),
  password: z
    .string()
    .min(6, 'Le mot de passe doit contenir au moins 6 caractères')
    .max(100, 'Le mot de passe ne peut pas dépasser 100 caractères'),
})

export const registerSchema = z.object({
  email: z
    .string()
    .email("Format d'email invalide")
    .min(1, "L'email est requis"),
  password: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Le mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre'
    ),
  firstName: z
    .string()
    .min(1, 'Le prénom est requis')
    .max(50, 'Le prénom ne peut pas dépasser 50 caractères'),
  lastName: z
    .string()
    .min(1, 'Le nom est requis')
    .max(50, 'Le nom ne peut pas dépasser 50 caractères'),
})

// Schémas de validation pour les suggestions IA
export const aiSuggestionSchema = z.object({
  industry: z
    .string()
    .min(1, "Le secteur d'activité est requis")
    .max(100, 'Le secteur ne peut pas dépasser 100 caractères'),
  tone: z
    .enum(['professional', 'casual', 'friendly', 'formal'])
    .default('professional'),
  platform: z.array(z.string()).min(1, 'Sélectionnez au moins une plateforme'),
  count: z
    .number()
    .min(1, 'Au moins 1 suggestion requise')
    .max(10, 'Maximum 10 suggestions autorisées')
    .default(5),
})

// Schémas de validation pour les paramètres utilisateur
export const userSettingsSchema = z.object({
  language: z.enum(['fr', 'en']).default('fr'),
  theme: z.enum(['light', 'dark', 'system']).default('system'),
  notifications: z.object({
    email: z.boolean().default(true),
    push: z.boolean().default(true),
    marketing: z.boolean().default(false),
    weeklyDigest: z.boolean().default(true),
  }),
  privacy: z.object({
    profileVisibility: z.enum(['public', 'private', 'team']).default('private'),
    dataSharing: z.boolean().default(false),
  }),
})

// Schémas de validation pour les médias
export const mediaUploadSchema = z.object({
  files: z
    .array(z.instanceof(File))
    .min(1, 'Au moins un fichier est requis')
    .max(10, 'Maximum 10 fichiers autorisés'),
  type: z.enum(['image', 'video']).default('image'),
  maxSize: z
    .number()
    .min(1, 'Taille minimale 1MB')
    .max(50, 'Taille maximale 50MB')
    .default(10), // 10MB par défaut
})

// Validation des types de fichiers
export const allowedImageTypes = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
]
export const allowedVideoTypes = [
  'video/mp4',
  'video/avi',
  'video/mov',
  'video/wmv',
]

export const fileTypeSchema = z.object({
  type: z
    .string()
    .refine(
      type =>
        allowedImageTypes.includes(type) || allowedVideoTypes.includes(type),
      'Type de fichier non supporté'
    ),
  size: z.number().max(50 * 1024 * 1024, 'Fichier trop volumineux (max 50MB)'),
})

// Fonction utilitaire pour valider les données
export const validateData = <T>(schema: z.ZodSchema<T>, data: unknown): T => {
  try {
    return schema.parse(data)
  } catch (error) {
    if (error instanceof z.ZodError) {
      const validationError = new Error('Validation failed')
      validationError.name = 'ValidationError'
      ;(validationError as any).details = error.errors
      throw validationError
    }
    throw error
  }
}

// Fonction utilitaire pour valider les données de manière sûre
export const validateDataSafe = <T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: string[] } => {
  try {
    const result = schema.parse(data)
    return { success: true, data: result }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        errors: error.errors.map(
          err => `${err.path.join('.')}: ${err.message}`
        ),
      }
    }
    return {
      success: false,
      errors: ['Erreur de validation inconnue'],
    }
  }
}

// Types TypeScript dérivés des schémas
export type Post = z.infer<typeof postSchema>
export type CreatePost = z.infer<typeof createPostSchema>
export type UpdatePost = z.infer<typeof updatePostSchema>
export type LoginData = z.infer<typeof loginSchema>
export type RegisterData = z.infer<typeof registerSchema>
export type AISuggestion = z.infer<typeof aiSuggestionSchema>
export type UserSettings = z.infer<typeof userSettingsSchema>
export type MediaUpload = z.infer<typeof mediaUploadSchema>
