import * as z from 'zod'

// Schémas de validation pour l'authentification

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, 'Le nom doit contenir au moins 2 caractères')
      .max(255, 'Le nom ne peut pas dépasser 255 caractères')
      .regex(
        /^[a-zA-ZÀ-ÿ\s'-]+$/,
        'Le nom ne peut contenir que des lettres, espaces, apostrophes et tirets'
      ),

    email: z
      .string()
      .min(1, "L'email est requis")
      .email("Format d'email invalide")
      .max(255, "L'email ne peut pas dépasser 255 caractères")
      .toLowerCase()
      .trim(),

    password: z
      .string()
      .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
      .max(128, 'Le mot de passe ne peut pas dépasser 128 caractères')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        'Le mot de passe doit contenir au moins une minuscule, une majuscule, un chiffre et un caractère spécial'
      ),

    confirmPassword: z.string(),

    company: z
      .string()
      .max(255, "Le nom de l'entreprise ne peut pas dépasser 255 caractères")
      .optional()
      .or(z.literal('')),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
  })

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "L'email est requis")
    .email("Format d'email invalide")
    .toLowerCase()
    .trim(),

  password: z.string().min(1, 'Le mot de passe est requis'),

  rememberMe: z.boolean().optional(),
})

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "L'email est requis")
    .email("Format d'email invalide")
    .toLowerCase()
    .trim(),
})

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Token requis'),

    password: z
      .string()
      .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
      .max(128, 'Le mot de passe ne peut pas dépasser 128 caractères')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        'Le mot de passe doit contenir au moins une minuscule, une majuscule, un chiffre et un caractère spécial'
      ),

    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
  })

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Le mot de passe actuel est requis'),

    newPassword: z
      .string()
      .min(8, 'Le nouveau mot de passe doit contenir au moins 8 caractères')
      .max(128, 'Le mot de passe ne peut pas dépasser 128 caractères')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        'Le mot de passe doit contenir au moins une minuscule, une majuscule, un chiffre et un caractère spécial'
      ),

    confirmPassword: z.string(),
  })
  .refine(data => data.newPassword === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
  })
  .refine(data => data.currentPassword !== data.newPassword, {
    message: "Le nouveau mot de passe doit être différent de l'ancien",
    path: ['newPassword'],
  })

// Types dérivés des schémas
export type RegisterFormData = z.infer<typeof registerSchema>
export type LoginFormData = z.infer<typeof loginSchema>
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>

// Fonctions utilitaires de validation

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validatePassword(password: string): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []

  if (password.length < 8) {
    errors.push('Au moins 8 caractères')
  }

  if (password.length > 128) {
    errors.push('Maximum 128 caractères')
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Au moins une lettre minuscule')
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Au moins une lettre majuscule')
  }

  if (!/\d/.test(password)) {
    errors.push('Au moins un chiffre')
  }

  if (!/[@$!%*?&]/.test(password)) {
    errors.push('Au moins un caractère spécial (@$!%*?&)')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

export function getPasswordStrength(password: string): {
  strength: 'weak' | 'fair' | 'good' | 'strong'
  score: number
} {
  let score = 0

  // Longueur
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (password.length >= 16) score += 1

  // Complexité
  if (/[a-z]/.test(password)) score += 1
  if (/[A-Z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[@$!%*?&]/.test(password)) score += 1
  if (/[^A-Za-z0-9@$!%*?&]/.test(password)) score += 1

  // Patterns
  if (!/(.)\1{2,}/.test(password)) score += 1 // Pas de répétition de 3+ caractères
  if (!/123|abc|qwe/i.test(password)) score += 1 // Pas de séquences communes

  const strength =
    score <= 3 ? 'weak' : score <= 5 ? 'fair' : score <= 7 ? 'good' : 'strong'

  return { strength, score }
}

// Fonction de sanitisation pour prévenir les attaques XSS
export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>'"&]/g, match => {
    const entities: Record<string, string> = {
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#x27;',
      '&': '&amp;',
    }
    return entities[match] || match
  })
}

// Fonction de validation côté client pour les fichiers
export function validateFile(file: File): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []
  const maxSize = parseInt(
    process.env.NEXT_PUBLIC_MAX_UPLOAD_SIZE || '52428800'
  ) // 50MB par défaut
  const allowedTypes = (
    process.env.NEXT_PUBLIC_SUPPORTED_FILE_TYPES || 'jpg,jpeg,png,gif,pdf'
  ).split(',')

  // Vérification de la taille
  if (file.size > maxSize) {
    errors.push(
      `Le fichier ne peut pas dépasser ${Math.round(maxSize / 1024 / 1024)}MB`
    )
  }

  // Vérification du type
  const fileExtension = file.name.split('.').pop()?.toLowerCase()
  if (!fileExtension || !allowedTypes.includes(fileExtension)) {
    errors.push(`Types de fichiers autorisés: ${allowedTypes.join(', ')}`)
  }

  // Vérification du nom de fichier
  if (file.name.length > 255) {
    errors.push('Le nom du fichier ne peut pas dépasser 255 caractères')
  }

  if (!/^[a-zA-Z0-9._-]+$/.test(file.name.replace(/\.[^.]+$/, ''))) {
    errors.push('Le nom du fichier contient des caractères non autorisés')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

// Rate limiting côté client (basique)
export class ClientRateLimit {
  private attempts: Map<string, number[]> = new Map()

  constructor(
    private maxAttempts: number = 5,
    private windowMs: number = 15 * 60 * 1000 // 15 minutes
  ) {}

  canAttempt(key: string): boolean {
    const now = Date.now()
    const attempts = this.attempts.get(key) || []

    // Nettoyer les tentatives anciennes
    const recentAttempts = attempts.filter(time => now - time < this.windowMs)

    this.attempts.set(key, recentAttempts)

    return recentAttempts.length < this.maxAttempts
  }

  recordAttempt(key: string): void {
    const attempts = this.attempts.get(key) || []
    attempts.push(Date.now())
    this.attempts.set(key, attempts)
  }

  getRemainingTime(key: string): number {
    const attempts = this.attempts.get(key) || []
    if (attempts.length === 0) return 0

    const oldestAttempt = Math.min(...attempts)
    const timeRemaining = this.windowMs - (Date.now() - oldestAttempt)

    return Math.max(timeRemaining, 0)
  }
}

// Instance globale pour le rate limiting de connexion
export const loginRateLimit = new ClientRateLimit(10, 15 * 60 * 1000) // 10 tentatives par 15 minutes
export const registerRateLimit = new ClientRateLimit(5, 15 * 60 * 1000) // 5 tentatives par 15 minutes
