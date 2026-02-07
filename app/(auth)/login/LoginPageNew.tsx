'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useLocale } from '@/hooks/useLocale'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Eye, EyeOff, Loader2, AlertTriangle } from 'lucide-react'

const createLoginSchema = (t: (key: string) => string) =>
  z.object({
    email: z.string().email(t('auth.invalidEmail')),
    password: z.string().min(6, t('auth.passwordMinLength')),
  })

export default function LoginPage() {
  const { login } = useAuth()
  const router = useRouter()
  const { t } = useLocale()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loginSchema = createLoginSchema(t)
  type LoginForm = z.infer<typeof loginSchema>

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    try {
      setIsLoading(true)
      setError(null)
      await login(data.email, data.password)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message || t('auth.loginError'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-md w-full space-y-8'>
        <div>
          <h1 className='text-center text-3xl font-extrabold text-gray-900'>
            Publimatik
          </h1>
          <h2 className='mt-6 text-center text-2xl font-bold text-gray-900'>
            {t('auth.welcomeBack')}
          </h2>
        </div>

        <Card className='p-8'>
          <form className='space-y-6' onSubmit={handleSubmit(onSubmit)}>
            {/* Affichage des erreurs */}
            {error && (
              <div className='flex items-center p-4 mb-4 text-red-800 border border-red-300 rounded-lg bg-red-50'>
                <AlertTriangle className='flex-shrink-0 w-4 h-4 mr-2' />
                <span className='text-sm'>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor='email'
                className='block text-sm font-medium text-gray-700'
              >
                {t('auth.email')}
              </label>
              <Input
                {...register('email')}
                type='email'
                autoComplete='email'
                className='mt-1'
                placeholder='votre@email.com'
                disabled={isLoading}
              />
              {errors.email && (
                <p className='mt-1 text-sm text-red-600'>
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor='password'
                className='block text-sm font-medium text-gray-700'
              >
                {t('auth.password')}
              </label>
              <div className='relative mt-1'>
                <Input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete='current-password'
                  placeholder='Password'
                  disabled={isLoading}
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
                <p className='mt-1 text-sm text-red-600'>
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className='flex items-center justify-between'>
              <div className='flex items-center'>
                <input
                  id='remember-me'
                  name='remember-me'
                  type='checkbox'
                  className='h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded'
                />
                <label
                  htmlFor='remember-me'
                  className='ml-2 block text-sm text-gray-900'
                >
                  {t('auth.rememberMe')}
                </label>
              </div>

              <div className='text-sm'>
                <Link
                  href='/forgot-password'
                  className='font-medium text-blue-600 hover:text-blue-500'
                >
                  {t('auth.forgotPassword')}
                </Link>
              </div>
            </div>

            <div>
              <Button type='submit' className='w-full' disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    {t('auth.signingIn')}
                  </>
                ) : (
                  t('auth.login')
                )}
              </Button>
            </div>

            <div className='text-center'>
              <span className='text-sm text-gray-600'>
                {t('auth.dontHaveAccount')}{' '}
                <Link
                  href='/register'
                  className='font-medium text-blue-600 hover:text-blue-500'
                >
                  {t('auth.register')}
                </Link>
              </span>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
