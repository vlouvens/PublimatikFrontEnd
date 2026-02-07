'use client'

import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Shield, Loader2, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import {
  loginSchema,
  registerSchema,
  LoginFormData,
  RegisterFormData,
  getPasswordStrength,
  validatePassword,
} from '@/lib/validation'
import { useAuthForm } from '@/hooks/useAuthForm'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

interface LoginFormProps {
  onSuccess?: () => void
  className?: string
}

export function LoginForm({ onSuccess, className }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectUrl = searchParams.get('redirect') || '/dashboard'

  const {
    handleLogin,
    isLoading,
    error,
    clearError,
    canAttemptLogin,
    loginTimeRemaining,
  } = useAuthForm()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  // Effacer les erreurs quand l'utilisateur tape
  useEffect(() => {
    if (error) {
      const timeoutId = setTimeout(() => clearError(), 5000)
      return () => clearTimeout(timeoutId)
    }
  }, [error, clearError])

  const onSubmit = async (data: LoginFormData) => {
    if (!canAttemptLogin) return

    try {
      const success = await handleLogin(data)

      if (success) {
        reset()
        onSuccess?.()
        router.push(redirectUrl)
      }
    } catch (error) {
      console.error('Erreur de connexion:', error)
    }
  }

  const formatTimeRemaining = (timeMs: number): string => {
    const minutes = Math.ceil(timeMs / 1000 / 60)
    return `${minutes} minute${minutes > 1 ? 's' : ''}`
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Shield className='h-5 w-5 text-blue-600' />
          Connexion sécurisée
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
          {/* Affichage des erreurs */}
          {error && (
            <Alert variant='destructive'>
              <AlertTriangle className='h-4 w-4' />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Rate limiting warning */}
          {!canAttemptLogin && (
            <Alert variant='destructive'>
              <AlertTriangle className='h-4 w-4' />
              <AlertDescription>
                Trop de tentatives de connexion. Réessayez dans{' '}
                {formatTimeRemaining(loginTimeRemaining)}.
              </AlertDescription>
            </Alert>
          )}

          {/* Email */}
          <div className='space-y-2'>
            <Label htmlFor='email'>Email</Label>
            <Input
              id='email'
              type='email'
              autoComplete='email'
              disabled={isLoading || !canAttemptLogin}
              {...register('email')}
              className={errors.email ? 'border-red-500' : ''}
            />
            {errors.email && (
              <p className='text-sm text-red-600'>{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div className='space-y-2'>
            <Label htmlFor='password'>Mot de passe</Label>
            <div className='relative'>
              <Input
                id='password'
                type={showPassword ? 'text' : 'password'}
                autoComplete='current-password'
                disabled={isLoading || !canAttemptLogin}
                {...register('password')}
                className={errors.password ? 'border-red-500 pr-10' : 'pr-10'}
              />
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='absolute right-0 top-0 h-full px-3 hover:bg-transparent'
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? (
                  <EyeOff className='h-4 w-4' />
                ) : (
                  <Eye className='h-4 w-4' />
                )}
              </Button>
            </div>
            {errors.password && (
              <p className='text-sm text-red-600'>{errors.password.message}</p>
            )}
          </div>

          {/* Remember me */}
          <div className='flex items-center space-x-2'>
            <input
              id='rememberMe'
              type='checkbox'
              className='rounded border-gray-300'
              {...register('rememberMe')}
            />
            <Label htmlFor='rememberMe' className='text-sm'>
              Se souvenir de moi
            </Label>
          </div>

          {/* Submit Button */}
          <Button
            type='submit'
            className='w-full'
            disabled={isLoading || isSubmitting || !canAttemptLogin}
          >
            {isLoading || isSubmitting ? (
              <>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                Connexion en cours...
              </>
            ) : (
              'Se connecter'
            )}
          </Button>

          {/* Links */}
          <div className='text-center space-y-2'>
            <Link
              href='/forgot-password'
              className='text-sm text-blue-600 hover:underline'
            >
              Mot de passe oublié ?
            </Link>
            <p className='text-sm text-gray-600'>
              Pas encore de compte ?{' '}
              <Link href='/register' className='text-blue-600 hover:underline'>
                S'inscrire
              </Link>
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

interface RegisterFormProps {
  onSuccess?: () => void
  className?: string
}

export function RegisterForm({ onSuccess, className }: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState<{
    strength: 'weak' | 'fair' | 'good' | 'strong'
    score: number
  }>({ strength: 'weak', score: 0 })

  const router = useRouter()
  const {
    handleRegister,
    isLoading,
    error,
    clearError,
    canAttemptRegister,
    registerTimeRemaining,
  } = useAuthForm()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const password = watch('password')

  // Calculer la force du mot de passe en temps réel
  useEffect(() => {
    if (password) {
      setPasswordStrength(getPasswordStrength(password))
    } else {
      setPasswordStrength({ strength: 'weak', score: 0 })
    }
  }, [password])

  // Effacer les erreurs
  useEffect(() => {
    if (error) {
      const timeoutId = setTimeout(() => clearError(), 5000)
      return () => clearTimeout(timeoutId)
    }
  }, [error, clearError])

  const onSubmit = async (data: RegisterFormData) => {
    if (!canAttemptRegister) return

    // Validation supplémentaire du mot de passe
    const validation = validatePassword(data.password)
    if (!validation.isValid) {
      return
    }

    try {
      const success = await handleRegister(data)

      if (success) {
        reset()
        onSuccess?.()
        router.push('/dashboard')
      }
    } catch (error) {
      console.error("Erreur d'inscription:", error)
    }
  }

  const getStrengthColor = (strength: string): string => {
    switch (strength) {
      case 'weak':
        return 'bg-red-500'
      case 'fair':
        return 'bg-orange-500'
      case 'good':
        return 'bg-yellow-500'
      case 'strong':
        return 'bg-green-500'
      default:
        return 'bg-gray-300'
    }
  }

  const getStrengthPercentage = (score: number): number => {
    return Math.min((score / 10) * 100, 100)
  }

  const formatTimeRemaining = (timeMs: number): string => {
    const minutes = Math.ceil(timeMs / 1000 / 60)
    return `${minutes} minute${minutes > 1 ? 's' : ''}`
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Shield className='h-5 w-5 text-blue-600' />
          Inscription sécurisée
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
          {/* Affichage des erreurs */}
          {error && (
            <Alert variant='destructive'>
              <AlertTriangle className='h-4 w-4' />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Rate limiting warning */}
          {!canAttemptRegister && (
            <Alert variant='destructive'>
              <AlertTriangle className='h-4 w-4' />
              <AlertDescription>
                Trop de tentatives d'inscription. Réessayez dans{' '}
                {formatTimeRemaining(registerTimeRemaining)}.
              </AlertDescription>
            </Alert>
          )}

          {/* Name */}
          <div className='space-y-2'>
            <Label htmlFor='name'>Nom complet</Label>
            <Input
              id='name'
              type='text'
              autoComplete='name'
              disabled={isLoading || !canAttemptRegister}
              {...register('name')}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && (
              <p className='text-sm text-red-600'>{errors.name.message}</p>
            )}
          </div>

          {/* Email */}
          <div className='space-y-2'>
            <Label htmlFor='email'>Email</Label>
            <Input
              id='email'
              type='email'
              autoComplete='email'
              disabled={isLoading || !canAttemptRegister}
              {...register('email')}
              className={errors.email ? 'border-red-500' : ''}
            />
            {errors.email && (
              <p className='text-sm text-red-600'>{errors.email.message}</p>
            )}
          </div>

          {/* Company (optional) */}
          <div className='space-y-2'>
            <Label htmlFor='company'>Entreprise (optionnel)</Label>
            <Input
              id='company'
              type='text'
              autoComplete='organization'
              disabled={isLoading || !canAttemptRegister}
              {...register('company')}
              className={errors.company ? 'border-red-500' : ''}
            />
            {errors.company && (
              <p className='text-sm text-red-600'>{errors.company.message}</p>
            )}
          </div>

          {/* Password */}
          <div className='space-y-2'>
            <Label htmlFor='password'>Mot de passe</Label>
            <div className='relative'>
              <Input
                id='password'
                type={showPassword ? 'text' : 'password'}
                autoComplete='new-password'
                disabled={isLoading || !canAttemptRegister}
                {...register('password')}
                className={errors.password ? 'border-red-500 pr-10' : 'pr-10'}
              />
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='absolute right-0 top-0 h-full px-3 hover:bg-transparent'
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? (
                  <EyeOff className='h-4 w-4' />
                ) : (
                  <Eye className='h-4 w-4' />
                )}
              </Button>
            </div>

            {/* Password strength indicator */}
            {password && (
              <div className='space-y-2'>
                <div className='flex justify-between text-xs'>
                  <span>Force du mot de passe</span>
                  <span className='capitalize'>
                    {passwordStrength.strength}
                  </span>
                </div>
                <Progress
                  value={getStrengthPercentage(passwordStrength.score)}
                  className={`h-2 ${getStrengthColor(passwordStrength.strength)}`}
                />
              </div>
            )}

            {errors.password && (
              <p className='text-sm text-red-600'>{errors.password.message}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div className='space-y-2'>
            <Label htmlFor='confirmPassword'>Confirmer le mot de passe</Label>
            <div className='relative'>
              <Input
                id='confirmPassword'
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete='new-password'
                disabled={isLoading || !canAttemptRegister}
                {...register('confirmPassword')}
                className={
                  errors.confirmPassword ? 'border-red-500 pr-10' : 'pr-10'
                }
              />
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='absolute right-0 top-0 h-full px-3 hover:bg-transparent'
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={isLoading}
              >
                {showConfirmPassword ? (
                  <EyeOff className='h-4 w-4' />
                ) : (
                  <Eye className='h-4 w-4' />
                )}
              </Button>
            </div>
            {errors.confirmPassword && (
              <p className='text-sm text-red-600'>
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type='submit'
            className='w-full'
            disabled={
              isLoading ||
              isSubmitting ||
              !canAttemptRegister ||
              passwordStrength.strength === 'weak'
            }
          >
            {isLoading || isSubmitting ? (
              <>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                Inscription en cours...
              </>
            ) : (
              "S'inscrire"
            )}
          </Button>

          {/* Terms */}
          <p className='text-xs text-gray-600 text-center'>
            En vous inscrivant, vous acceptez nos{' '}
            <Link href='/legal/terms' className='text-blue-600 hover:underline'>
              Conditions d'utilisation
            </Link>{' '}
            et notre{' '}
            <Link
              href='/legal/privacy'
              className='text-blue-600 hover:underline'
            >
              Politique de confidentialité
            </Link>
          </p>

          {/* Login link */}
          <p className='text-sm text-gray-600 text-center'>
            Déjà un compte ?{' '}
            <Link href='/login' className='text-blue-600 hover:underline'>
              Se connecter
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
