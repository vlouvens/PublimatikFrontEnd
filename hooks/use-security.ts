import { useState, useCallback, useRef } from 'react'

interface SecurityConfig {
  maxAttempts: number
  lockoutDuration: number // en millisecondes
  suspiciousActivity: {
    maxFailedLogins: number
    timeWindow: number // en millisecondes
  }
}

interface SecurityState {
  isLocked: boolean
  attempts: number
  lastAttemptTime: number
  suspiciousActivityDetected: boolean
}

const DEFAULT_CONFIG: SecurityConfig = {
  maxAttempts: 5,
  lockoutDuration: 15 * 60 * 1000, // 15 minutes
  suspiciousActivity: {
    maxFailedLogins: 3,
    timeWindow: 10 * 60 * 1000, // 10 minutes
  },
}

export function useSecurityMeasures(config: Partial<SecurityConfig> = {}) {
  const finalConfig = { ...DEFAULT_CONFIG, ...config }
  const [securityState, setSecurityState] = useState<SecurityState>({
    isLocked: false,
    attempts: 0,
    lastAttemptTime: 0,
    suspiciousActivityDetected: false,
  })

  const failedAttemptsRef = useRef<number[]>([])

  // Fonction pour valider l'entrée utilisateur contre les attaques XSS
  const sanitizeInput = useCallback((input: string): string => {
    return input
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
  }, [])

  // Fonction pour détecter une activité suspecte
  const checkSuspiciousActivity = useCallback(() => {
    const now = Date.now()
    const recentFailures = failedAttemptsRef.current.filter(
      timestamp => now - timestamp < finalConfig.suspiciousActivity.timeWindow
    )

    if (
      recentFailures.length >= finalConfig.suspiciousActivity.maxFailedLogins
    ) {
      setSecurityState(prev => ({
        ...prev,
        suspiciousActivityDetected: true,
      }))
      return true
    }
    return false
  }, [finalConfig.suspiciousActivity])

  // Fonction pour enregistrer une tentative échouée
  const recordFailedAttempt = useCallback(() => {
    const now = Date.now()
    failedAttemptsRef.current.push(now)

    // Nettoyer les anciennes tentatives
    failedAttemptsRef.current = failedAttemptsRef.current.filter(
      timestamp => now - timestamp < finalConfig.suspiciousActivity.timeWindow
    )

    setSecurityState(prev => {
      const newAttempts = prev.attempts + 1
      const shouldLock = newAttempts >= finalConfig.maxAttempts

      if (shouldLock) {
        // Programmer le déblocage automatique
        setTimeout(() => {
          setSecurityState(current => ({
            ...current,
            isLocked: false,
            attempts: 0,
          }))
        }, finalConfig.lockoutDuration)
      }

      return {
        ...prev,
        attempts: newAttempts,
        lastAttemptTime: now,
        isLocked: shouldLock,
      }
    })

    checkSuspiciousActivity()
  }, [finalConfig, checkSuspiciousActivity])

  // Fonction pour réinitialiser après une action réussie
  const resetSecurity = useCallback(() => {
    setSecurityState({
      isLocked: false,
      attempts: 0,
      lastAttemptTime: 0,
      suspiciousActivityDetected: false,
    })
    failedAttemptsRef.current = []
  }, [])

  // Fonction pour vérifier si une action peut être effectuée
  const canPerformAction = useCallback(() => {
    if (securityState.isLocked) {
      const timeRemaining =
        finalConfig.lockoutDuration -
        (Date.now() - securityState.lastAttemptTime)
      if (timeRemaining > 0) {
        return {
          allowed: false,
          reason: `Account temporairement verrouillé. Essayez dans ${Math.ceil(timeRemaining / 1000 / 60)} minutes.`,
          timeRemaining,
        }
      } else {
        // Le verrouillage a expiré
        setSecurityState(prev => ({ ...prev, isLocked: false, attempts: 0 }))
      }
    }

    if (securityState.suspiciousActivityDetected) {
      return {
        allowed: false,
        reason: 'Activité suspecte détectée. Veuillez contacter le support.',
        timeRemaining: 0,
      }
    }

    return { allowed: true, reason: null, timeRemaining: 0 }
  }, [securityState, finalConfig.lockoutDuration])

  // Fonction pour valider la force du mot de passe
  const validatePasswordStrength = useCallback((password: string) => {
    const checks = {
      length: password.length >= 12,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      numbers: /\d/.test(password),
      symbols: /[@$!%*?&]/.test(password),
      noRepeating: !/(.)\1{2,}/.test(password),
      noCommonPatterns: !/(123|abc|password|admin|qwerty)/i.test(password),
    }

    const score = Object.values(checks).filter(Boolean).length
    const strength = score < 4 ? 'faible' : score < 6 ? 'moyen' : 'fort'

    return {
      score,
      strength,
      checks,
      isValid: score >= 6,
    }
  }, [])

  // Fonction pour détecter des modèles d'attaque
  const detectAttackPattern = useCallback((input: string) => {
    const patterns = [
      /<script.*?>.*?<\/script>/gi, // Scripts
      /javascript:/gi, // JavaScript protocol
      /on\w+\s*=/gi, // Event handlers
      /\b(union|select|insert|update|delete|drop|create|alter|exec)\b/gi, // SQL keywords
      /\.\./gi, // Path traversal
      /%3c|%3e|%22|%27/gi, // URL encoded characters
    ]

    return patterns.some(pattern => pattern.test(input))
  }, [])

  return {
    securityState,
    sanitizeInput,
    recordFailedAttempt,
    resetSecurity,
    canPerformAction,
    validatePasswordStrength,
    detectAttackPattern,
    isSecure:
      !securityState.isLocked && !securityState.suspiciousActivityDetected,
  }
}

// Hook pour surveiller les sessions
export function useSessionSecurity() {
  const [sessionData, setSessionData] = useState({
    lastActivity: Date.now(),
    warningShown: false,
  })

  const SESSION_TIMEOUT = 30 * 60 * 1000 // 30 minutes
  const WARNING_TIME = 25 * 60 * 1000 // 25 minutes

  const updateActivity = useCallback(() => {
    setSessionData({
      lastActivity: Date.now(),
      warningShown: false,
    })
  }, [])

  const checkSessionTimeout = useCallback(() => {
    const now = Date.now()
    const timeSinceActivity = now - sessionData.lastActivity

    if (timeSinceActivity > SESSION_TIMEOUT) {
      return { expired: true, showWarning: false }
    }

    if (timeSinceActivity > WARNING_TIME && !sessionData.warningShown) {
      setSessionData(prev => ({ ...prev, warningShown: true }))
      return { expired: false, showWarning: true }
    }

    return { expired: false, showWarning: false }
  }, [sessionData, SESSION_TIMEOUT, WARNING_TIME])

  return {
    updateActivity,
    checkSessionTimeout,
    timeRemaining: Math.max(
      0,
      SESSION_TIMEOUT - (Date.now() - sessionData.lastActivity)
    ),
  }
}
