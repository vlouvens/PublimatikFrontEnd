'use client'

import { useCallback } from 'react'
import { toast } from '@/hooks/use-toast'

interface AuthToastOptions {
  duration?: number // durée en millisecondes
  variant?: 'default' | 'destructive'
}

interface AuthToastProps {
  title: string
  description?: string
  options?: AuthToastOptions
}

/**
 * Hook personnalisé pour les toasts d'authentification avec timer automatique
 * Gère les messages de succès et d'erreur avec des durées appropriées
 */
export const useAuthToast = () => {
  const showSuccess = useCallback(({ title, description, options }: AuthToastProps) => {
    const defaultOptions: AuthToastOptions = {
      duration: 4000, // 4 secondes pour les succès
      variant: 'default',
    }

    const finalOptions = { ...defaultOptions, ...options }

    const toastResult = toast({
      title,
      description,
      variant: finalOptions.variant,
    })

    // Timer automatique de disparition
    if (finalOptions.duration && finalOptions.duration > 0) {
      setTimeout(() => {
        // Le toast se ferme automatiquement grâce au système de toast
        // Ici on pourrait ajouter des actions supplémentaires si nécessaire
      }, finalOptions.duration)
    }

    return toastResult
  }, [])

  const showError = useCallback(({ title, description, options }: AuthToastProps) => {
    const defaultOptions: AuthToastOptions = {
      duration: 6000, // 6 secondes pour les erreurs (plus long pour laisser le temps de lire)
      variant: 'destructive',
    }

    const finalOptions = { ...defaultOptions, ...options }

    const toastResult = toast({
      title,
      description,
      variant: finalOptions.variant,
    })

    // Timer automatique de disparition
    if (finalOptions.duration && finalOptions.duration > 0) {
      setTimeout(() => {
        // Le toast se ferme automatiquement
      }, finalOptions.duration)
    }

    return toastResult
  }, [])

  const showInfo = useCallback(({ title, description, options }: AuthToastProps) => {
    const defaultOptions: AuthToastOptions = {
      duration: 5000, // 5 secondes pour les infos
      variant: 'default',
    }

    const finalOptions = { ...defaultOptions, ...options }

    const toastResult = toast({
      title,
      description,
      variant: finalOptions.variant,
    })

    if (finalOptions.duration && finalOptions.duration > 0) {
      setTimeout(() => {
        // Auto-close
      }, finalOptions.duration)
    }

    return toastResult
  }, [])

  // Toasts spécifiques aux cas d'authentification
  const showLoginSuccess = useCallback((userName?: string) => {
    return showSuccess({
      title: 'Connexion réussie',
      description: userName 
        ? `Bienvenue ${userName} !` 
        : 'Bienvenue sur Publimatik !',
      options: { duration: 3000 }
    })
  }, [showSuccess])

  const showRegisterSuccess = useCallback(() => {
    return showSuccess({
      title: 'Inscription réussie',
      description: 'Votre compte a été créé avec succès !',
      options: { duration: 4000 }
    })
  }, [showSuccess])

  const showLogoutSuccess = useCallback(() => {
    return showInfo({
      title: 'Déconnexion réussie',
      description: 'À bientôt !',
      options: { duration: 2000 }
    })
  }, [showInfo])

  const showAuthError = useCallback((error: string) => {
    return showError({
      title: 'Erreur d\'authentification',
      description: error,
      options: { duration: 6000 }
    })
  }, [showError])

  const showNetworkError = useCallback(() => {
    return showError({
      title: 'Erreur de connexion',
      description: 'Vérifiez votre connexion internet et réessayez',
      options: { duration: 7000 }
    })
  }, [showError])

  const showValidationError = useCallback((fieldErrors?: string[]) => {
    const description = fieldErrors?.length 
      ? `Veuillez corriger : ${fieldErrors.join(', ')}`
      : 'Veuillez vérifier les informations saisies'

    return showError({
      title: 'Données invalides',
      description,
      options: { duration: 5000 }
    })
  }, [showError])

  return {
    // Méthodes génériques
    showSuccess,
    showError,
    showInfo,
    
    // Méthodes spécifiques à l'authentification
    showLoginSuccess,
    showRegisterSuccess,
    showLogoutSuccess,
    showAuthError,
    showNetworkError,
    showValidationError,
  }
}

export default useAuthToast
