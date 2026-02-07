'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Mail, Lock, User, Loader2, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { authService } from '@/services/authService'
import { toast } from '@/hooks/use-toast'

const registerSchema = z
  .object({
    firstName: z.string().min(1, 'Le prénom est requis'),
    lastName: z.string().min(1, 'Le nom est requis'),
    email: z.string().email('Adresse email invalide'),
    password: z
      .string()
      .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
      .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
      .regex(/[a-z]/, 'Le mot de passe doit contenir au moins une minuscule')
      .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre'),
    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
  })

type RegisterForm = z.infer<typeof registerSchema>

export function ModernRegisterForm() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  const password = watch('password')

  const getPasswordStrength = (password: string) => {
    if (!password) return { strength: 0, label: '', color: '' }
    
    let score = 0
    if (password.length >= 8) score++
    if (/[A-Z]/.test(password)) score++
    if (/[a-z]/.test(password)) score++
    if (/[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++
    
    if (score <= 2) {
      return { strength: score, label: 'Very Weak', color: 'bg-red-500' }
    }
    if (score === 3) {
      return { strength: score, label: 'Weak', color: 'bg-orange-500' }
    }
    if (score === 4) {
      return { strength: score, label: 'Good', color: 'bg-yellow-500' }
    }
    return { strength: score, label: 'Strong', color: 'bg-green-500' }
  }

  const passwordStrength = getPasswordStrength(password || '')

  const onSubmit = async (data: RegisterForm) => {
    try {
      setIsLoading(true)
      setError(null)
      
      await authService.register({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
      })
      
      toast({
        title: 'Inscription réussie',
        description: 
          'Votre compte a été créé avec succès. Redirection vers le tableau de bord...',
      })
      
      router.replace('/dashboard')
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'inscription")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-gray-50 flex items-center justify-center p-4'>
      <div className='w-full max-w-md'>
        {/* Logo et titre */}
        <div className='text-center mb-8'>
          <div className='inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4'>
            <User className='w-8 h-8 text-white' />
          </div>
          <h1 className='text-2xl font-bold text-gray-900 mb-2'>
            Create your account
          </h1>
          <p className='text-gray-600'>
            Join Publimatik and start managing
            <br />
            your marketing content effortlessly
          </p>
        </div>

        {/* Formulaire */}
        <div className='bg-white rounded-2xl shadow-lg p-8'>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
            {/* Nom et Prénom */}
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label
                  htmlFor='firstName'
                  className='block text-sm font-medium text-gray-700 mb-2'
                >
                  First name
                </label>
                <div className='relative'>
                  <User className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                  <Input
                    {...register('firstName')}
                    type='text'
                    placeholder='John'
                    className='pl-11 h-12 rounded-lg border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                  />
                </div>
                {errors.firstName && (
                  <p className='mt-1 text-sm text-red-600'>
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor='lastName'
                  className='block text-sm font-medium text-gray-700 mb-2'
                >
                  Last name
                </label>
                <div className='relative'>
                  <User className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                  <Input
                    {...register('lastName')}
                    type='text'
                    placeholder='Doe'
                    className='pl-11 h-12 rounded-lg border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                  />
                </div>
                {errors.lastName && (
                  <p className='mt-1 text-sm text-red-600'>
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor='email'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                Email address
              </label>
              <div className='relative'>
                <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                <Input
                  {...register('email')}
                  type='email'
                  placeholder='john@example.com'
                  className='pl-11 h-12 rounded-lg border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                />
              </div>
              {errors.email && (
                <p className='mt-1 text-sm text-red-600'>
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor='password'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                Password
              </label>
              <div className='relative'>
                <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                <Input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder='Enter your password'
                  className='pl-11 pr-11 h-12 rounded-lg border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                />
                <button
                  type='button'
                  onClick={() => setShowPassword(!showPassword)}
                  className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600'
                >
                  {showPassword ? (
                    <EyeOff className='w-5 h-5' />
                  ) : (
                    <Eye className='w-5 h-5' />
                  )}
                </button>
              </div>
              
              {/* Password strength indicator */}
              {password && (
                <div className='mt-2'>
                  <div className='flex items-center gap-2 mb-2'>
                    <div className='flex-1 h-2 bg-gray-200 rounded-full overflow-hidden'>
                      <div
                        className={`h-full ${passwordStrength.color} transition-all duration-300`}
                        style={{
                          width: `${(passwordStrength.strength / 5) * 100}%`,
                        }}
                      />
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        passwordStrength.strength <= 2
                          ? 'text-red-600'
                          : passwordStrength.strength === 3
                          ? 'text-orange-600'
                          : passwordStrength.strength === 4
                          ? 'text-yellow-600'
                          : 'text-green-600'
                      }`}
                    >
                      {passwordStrength.label}
                    </span>
                  </div>
                  
                  {/* Password requirements */}
                  <div className='text-xs space-y-1'>
                    <div className='flex items-center gap-2'>
                      {password.length >= 8 ? (
                        <Check className='w-3 h-3 text-green-500' />
                      ) : (
                        <X className='w-3 h-3 text-red-500' />
                      )}
                      <span
                        className={
                          password.length >= 8 ? 'text-green-600' : 'text-red-600'
                        }
                      >
                        At least 8 characters
                      </span>
                    </div>
                    <div className='flex items-center gap-2'>
                      {/[A-Z]/.test(password) ? (
                        <Check className='w-3 h-3 text-green-500' />
                      ) : (
                        <X className='w-3 h-3 text-red-500' />
                      )}
                      <span
                        className={
                          /[A-Z]/.test(password) ? 'text-green-600' : 'text-red-600'
                        }
                      >
                        One uppercase letter
                      </span>
                    </div>
                    <div className='flex items-center gap-2'>
                      {/[0-9]/.test(password) ? (
                        <Check className='w-3 h-3 text-green-500' />
                      ) : (
                        <X className='w-3 h-3 text-red-500' />
                      )}
                      <span
                        className={
                          /[0-9]/.test(password) ? 'text-green-600' : 'text-red-600'
                        }
                      >
                        One number
                      </span>
                    </div>
                  </div>
                </div>
              )}
              
              {errors.password && (
                <p className='mt-1 text-sm text-red-600'>
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor='confirmPassword'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                Confirm password
              </label>
              <div className='relative'>
                <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                <Input
                  {...register('confirmPassword')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder='Confirm your password'
                  className='pl-11 pr-11 h-12 rounded-lg border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                />
                <button
                  type='button'
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600'
                >
                  {showConfirmPassword ? (
                    <EyeOff className='w-5 h-5' />
                  ) : (
                    <Eye className='w-5 h-5' />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className='mt-1 text-sm text-red-600'>
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Error message */}
            {error && (
              <div className='bg-red-50 border border-red-200 rounded-lg p-4'>
                <p className='text-sm text-red-600'>{error}</p>
              </div>
            )}

            {/* Submit button */}
            <Button
              type='submit'
              disabled={isLoading}
              className='w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors'
            >
              {isLoading ? (
                <div className='flex items-center gap-2'>
                  <Loader2 className='w-5 h-5 animate-spin' />
                  Creating account...
                </div>
              ) : (
                'Create account'
              )}
            </Button>

            {/* Sign in link */}
            <div className='text-center'>
              <span className='text-gray-600'>Already have an account? </span>
              <Link
                href='/login'
                className='text-blue-600 hover:text-blue-700 font-semibold'
              >
                Sign in
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
