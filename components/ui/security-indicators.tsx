'use client'

import { useMemo } from 'react'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react'

interface PasswordStrengthChecks {
  length: boolean
  uppercase: boolean
  lowercase: boolean
  numbers: boolean
  symbols: boolean
  noRepeating: boolean
  noCommonPatterns: boolean
}

interface PasswordStrengthProps {
  password: string
  showDetails?: boolean
}

export function PasswordStrengthIndicator({
  password,
  showDetails = true,
}: PasswordStrengthProps) {
  const strength = useMemo(() => {
    if (!password)
      return {
        score: 0,
        strength: 'aucun',
        checks: {} as PasswordStrengthChecks,
      }

    const checks: PasswordStrengthChecks = {
      length: password.length >= 12,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      numbers: /\d/.test(password),
      symbols: /[@$!%*?&]/.test(password),
      noRepeating: !/(.)\1{2,}/.test(password),
      noCommonPatterns: !/(123|abc|password|admin|qwerty)/i.test(password),
    }

    const score = Object.values(checks).filter(Boolean).length
    let strength = 'faible'
    if (score >= 6) strength = 'fort'
    else if (score >= 4) strength = 'moyen'

    return { score, strength, checks }
  }, [password])

  const progressValue = (strength.score / 7) * 100

  const getStrengthColor = (strength: string) => {
    switch (strength) {
      case 'fort':
        return 'text-green-600'
      case 'moyen':
        return 'text-orange-600'
      default:
        return 'text-red-600'
    }
  }

  const getProgressColor = (strength: string) => {
    switch (strength) {
      case 'fort':
        return 'bg-green-600'
      case 'moyen':
        return 'bg-orange-600'
      default:
        return 'bg-red-600'
    }
  }

  if (!password) return null

  const requirements = [
    {
      key: 'length',
      label: 'Au moins 12 caractères',
      passed: strength.checks.length,
    },
    {
      key: 'uppercase',
      label: 'Une majuscule',
      passed: strength.checks.uppercase,
    },
    {
      key: 'lowercase',
      label: 'Une minuscule',
      passed: strength.checks.lowercase,
    },
    { key: 'numbers', label: 'Un chiffre', passed: strength.checks.numbers },
    {
      key: 'symbols',
      label: 'Un caractère spécial (@$!%*?&)',
      passed: strength.checks.symbols,
    },
    {
      key: 'noRepeating',
      label: 'Pas plus de 2 caractères identiques consécutifs',
      passed: strength.checks.noRepeating,
    },
    {
      key: 'noCommonPatterns',
      label: 'Pas de motifs courants',
      passed: strength.checks.noCommonPatterns,
    },
  ]

  return (
    <div className='space-y-3'>
      <div className='flex items-center justify-between'>
        <span className='text-sm font-medium'>Force du mot de passe:</span>
        <Badge
          variant='outline'
          className={getStrengthColor(strength.strength)}
        >
          {strength.strength}
        </Badge>
      </div>

      <div className='space-y-2'>
        <Progress value={progressValue} className='h-2' />
        <div
          className={`h-2 rounded-full ${getProgressColor(strength.strength)}`}
          style={{ width: `${progressValue}%` }}
        />
      </div>

      {showDetails && (
        <div className='space-y-2'>
          <p className='text-sm font-medium text-gray-700'>Exigences:</p>
          <div className='space-y-1'>
            {requirements.map(req => (
              <div key={req.key} className='flex items-center gap-2 text-sm'>
                {req.passed ? (
                  <CheckCircle className='h-4 w-4 text-green-600' />
                ) : (
                  <XCircle className='h-4 w-4 text-red-600' />
                )}
                <span
                  className={req.passed ? 'text-green-700' : 'text-red-700'}
                >
                  {req.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Composant pour les alertes de sécurité
interface SecurityAlertProps {
  type: 'warning' | 'error' | 'info'
  title: string
  message: string
  onDismiss?: () => void
}

export function SecurityAlert({
  type,
  title,
  message,
  onDismiss,
}: SecurityAlertProps) {
  const getIcon = () => {
    switch (type) {
      case 'error':
        return <XCircle className='h-5 w-5 text-red-600' />
      case 'warning':
        return <AlertCircle className='h-5 w-5 text-orange-600' />
      default:
        return <CheckCircle className='h-5 w-5 text-blue-600' />
    }
  }

  const getBgColor = () => {
    switch (type) {
      case 'error':
        return 'bg-red-50 border-red-200'
      case 'warning':
        return 'bg-orange-50 border-orange-200'
      default:
        return 'bg-blue-50 border-blue-200'
    }
  }

  const getTextColor = () => {
    switch (type) {
      case 'error':
        return 'text-red-800'
      case 'warning':
        return 'text-orange-800'
      default:
        return 'text-blue-800'
    }
  }

  return (
    <div className={`p-4 border rounded-lg ${getBgColor()}`}>
      <div className='flex items-start gap-3'>
        {getIcon()}
        <div className='flex-1'>
          <h4 className={`font-medium ${getTextColor()}`}>{title}</h4>
          <p className={`mt-1 text-sm ${getTextColor()}`}>{message}</p>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className={`p-1 hover:bg-opacity-20 hover:bg-gray-600 rounded ${getTextColor()}`}
          >
            <XCircle className='h-4 w-4' />
          </button>
        )}
      </div>
    </div>
  )
}
