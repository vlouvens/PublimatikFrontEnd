/**
 * Formulaire de connexion moderne avec intégration API
 *
 * Principes appliqués:
 * - Single Responsibility: Gestion de la connexion uniquement
 * - Validation côté client et serveur
 * - UX optimisée avec états de chargement
 * - Accessibilité complète
 */

'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, LogIn, Mail, Lock } from 'lucide-react'
import { useAuth } from '@/components/providers/AuthProvider'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import type { LoginFormData, LoginFormErrors } from '@/types/api-auth'

// ========================================
// INTERFACES ET TYPES
// ========================================

interface LoginFormProps {
  onSuccess?: () => void
  className?: string
  showRememberMe?: boolean
  showForgotPassword?: boolean
  showRegisterLink?: boolean
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

/**
 * Formulaire de connexion avec validation avancée
 * Intégré avec le nouveau système d'authentification API
 */
export function ModernLoginForm({
  onSuccess,
  className = '',
  showRememberMe = true,
  showForgotPassword = true,
  showRegisterLink = true,
}: LoginFormProps) {
  // ========================================
  // ÉTAT LOCAL
  // ========================================

  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  })

  const [errors, setErrors] = useState<LoginFormErrors>({})
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  // ========================================
  // HOOKS
  // ========================================

  const { login, loading, error, clearError } = useAuth()

  // ========================================
  // VALIDATION
  // ========================================

  /**
   * Valide les données du formulaire côté client
   * Applique le principe de validation précoce
   */
  const validateForm = (): boolean => {
    const newErrors: LoginFormErrors = {}

    // Validation email
    if (!formData.email.trim()) {
      newErrors.email = "L'adresse email est requise"
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = "Format d'email invalide"
    }

    // Validation mot de passe
    if (!formData.password) {
      newErrors.password = 'Le mot de passe est requis'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  /**
   * Validation simple du format email
   */
  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  // ========================================
  // HANDLERS
  // ========================================

  /**
   * Gère les changements dans les champs du formulaire
   */
  const handleInputChange =
    (field: keyof LoginFormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value
      setFormData(prev => ({ ...prev, [field]: value }))

      // Nettoyer l'erreur du champ modifié
      if (errors[field]) {
        setErrors(prev => ({ ...prev, [field]: undefined }))
      }

      // Nettoyer l'erreur générale si elle existe
      if (error) {
        clearError()
      }
    }

  /**
   * Gère la soumission du formulaire
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      await login(formData)
      onSuccess?.()
    } catch (err) {
      // L'erreur est gérée par le hook useAuth
      console.warn('Erreur de connexion:', err)
    }
  }

  /**
   * Gère l'affichage/masquage du mot de passe
   */
  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev)
  }

  // ========================================
  // HELPERS DE STYLE
  // ========================================

  const getInputClassName = (fieldName: keyof LoginFormErrors) => {
    const baseClasses = `
      w-full px-4 py-3 pl-12 rounded-lg border
      focus:outline-none focus:ring-2 focus:ring-offset-2
      transition-colors duration-200
      placeholder-gray-400
    `.trim()

    const errorClasses = errors[fieldName]
      ? 'border-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50'
      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500 bg-white'

    return `${baseClasses} ${errorClasses}`
  }

  // ========================================
  // RENDU
  // ========================================

  return (
    <div className={`w-full max-w-md mx-auto ${className}`}>
      {/* En-tête du formulaire */}
      <div className='text-center mb-8'>
        <div className='mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4'>
          <LogIn className='w-8 h-8 text-blue-600' />
        </div>
        <h1 className='text-2xl font-bold text-gray-900 mb-2'>
          Connexion à Publimatik
        </h1>
        <p className='text-gray-600'>
          Accédez à votre espace de gestion publicitaire
        </p>
      </div>

      {/* Alerte d'erreur globale */}
      <ErrorAlert
        error={error}
        onClose={clearError}
        className='mb-6'
        variant='error'
      />

      {/* Formulaire */}
      <form onSubmit={handleSubmit} className='space-y-6' noValidate>
        {/* Champ Email */}
        <div>
          <label
            htmlFor='email'
            className='block text-sm font-medium text-gray-700 mb-2'
          >
            Adresse email
          </label>
          <div className='relative'>
            <Mail className='absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400' />
            <input
              id='email'
              type='email'
              value={formData.email}
              onChange={handleInputChange('email')}
              className={getInputClassName('email')}
              placeholder='votre@email.com'
              autoComplete='email'
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
          </div>
          {errors.email && (
            <p
              id='email-error'
              className='mt-1 text-sm text-red-600'
              role='alert'
            >
              {errors.email}
            </p>
          )}
        </div>

        {/* Champ Mot de passe */}
        <div>
          <label
            htmlFor='password'
            className='block text-sm font-medium text-gray-700 mb-2'
          >
            Mot de passe
          </label>
          <div className='relative'>
            <Lock className='absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400' />
            <input
              id='password'
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleInputChange('password')}
              className={getInputClassName('password')}
              placeholder='Votre mot de passe'
              autoComplete='current-password'
              aria-describedby={errors.password ? 'password-error' : undefined}
            />
            <button
              type='button'
              onClick={togglePasswordVisibility}
              className='absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none'
              aria-label={
                showPassword
                  ? 'Masquer le mot de passe'
                  : 'Afficher le mot de passe'
              }
            >
              {showPassword ? (
                <EyeOff className='h-5 w-5' />
              ) : (
                <Eye className='h-5 w-5' />
              )}
            </button>
          </div>
          {errors.password && (
            <p
              id='password-error'
              className='mt-1 text-sm text-red-600'
              role='alert'
            >
              {errors.password}
            </p>
          )}
        </div>

        {/* Options */}
        <div className='flex items-center justify-between'>
          {showRememberMe && (
            <div className='flex items-center'>
              <input
                id='remember-me'
                type='checkbox'
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className='h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded'
              />
              <label
                htmlFor='remember-me'
                className='ml-2 block text-sm text-gray-700'
              >
                Se souvenir de moi
              </label>
            </div>
          )}

          {showForgotPassword && (
            <Link
              href='/forgot-password'
              className='text-sm text-blue-600 hover:text-blue-500 focus:outline-none focus:underline'
            >
              Mot de passe oublié ?
            </Link>
          )}
        </div>

        {/* Bouton de soumission */}
        <button
          type='submit'
          disabled={loading}
          className={`
            w-full flex justify-center items-center py-3 px-4 border border-transparent
            rounded-lg shadow-sm text-sm font-medium text-white
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
            transition-colors duration-200
            ${
              loading
                ? 'bg-blue-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }
          `}
        >
          {loading ? (
            <>
              <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2'></div>
              Connexion en cours...
            </>
          ) : (
            <>
              <LogIn className='h-4 w-4 mr-2' />
              Se connecter
            </>
          )}
        </button>
      </form>

      {/* Lien d'inscription */}
      {showRegisterLink && (
        <div className='mt-6 text-center'>
          <p className='text-sm text-gray-600'>
            Pas encore de compte ?{' '}
            <Link
              href='/register'
              className='font-medium text-blue-600 hover:text-blue-500 focus:outline-none focus:underline'
            >
              Créer un compte
            </Link>
          </p>
        </div>
      )}
    </div>
  )
}
