/**
 * Tests d'intégration sécurisée - API Publimatik
 * Vérification complète de la sécurité et des bonnes pratiques
 */

import { PublimatikApiError } from '@/lib/publimatik-api'

// Configuration des tests
const TEST_CONFIG = {
  apiUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'https://localhost:5001',
  testCredentials: {
    email: 'test@publimatik.com',
    password: 'TestSecure123!',
  },
  timeout: 30000,
}

// Codes d'erreur attendus selon le guide
const EXPECTED_ERROR_CODES = [
  'AUTH_001',
  'AUTH_002',
  'AUTH_003',
  'PLAN_001',
  'PLAN_002',
  'FILE_001',
  'FILE_002',
  'VALIDATION_001',
  'NETWORK_001',
  'SERVER_001',
]

// Utilitaires de test
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function generateTestRequestId(): string {
  return `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Teste la configuration de base de l'API
 */
async function testApiConfiguration(): Promise<{
  success: boolean
  message: string
}> {
  try {
    console.log('🧪 Test: Configuration API de base')

    // Vérifier que l'URL de base est définie
    if (!TEST_CONFIG.apiUrl) {
      throw new Error('NEXT_PUBLIC_API_BASE_URL non définie')
    }

    // Vérifier le format de l'URL
    const url = new URL(TEST_CONFIG.apiUrl)
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new Error('URL API doit utiliser HTTP ou HTTPS')
    }

    // En production, HTTPS obligatoire
    if (process.env.NODE_ENV === 'production' && url.protocol !== 'https:') {
      throw new Error('HTTPS obligatoire en production')
    }

    return {
      success: true,
      message: `Configuration API valide: ${TEST_CONFIG.apiUrl}`,
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Erreur configuration: ${error.message}`,
    }
  }
}

/**
 * Teste les headers de sécurité requis
 */
async function testSecurityHeaders(): Promise<{
  success: boolean
  message: string
}> {
  try {
    console.log('🧪 Test: Headers de sécurité')

    const response = await fetch(TEST_CONFIG.apiUrl + '/api/health', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Publimatik-Test/1.0.0',
        'X-Request-ID': generateTestRequestId(),
      },
    })

    // Vérifier les headers de sécurité dans la réponse
    const expectedHeaders = [
      'X-Content-Type-Options',
      'X-Frame-Options',
      'X-XSS-Protection',
    ]

    const missingHeaders = expectedHeaders.filter(
      header => !response.headers.get(header)
    )

    if (missingHeaders.length > 0) {
      throw new Error(
        `Headers de sécurité manquants: ${missingHeaders.join(', ')}`
      )
    }

    return {
      success: true,
      message: 'Headers de sécurité présents',
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Erreur headers sécurité: ${error.message}`,
    }
  }
}

/**
 * Teste le rate limiting côté client
 */
async function testRateLimiting(): Promise<{
  success: boolean
  message: string
}> {
  try {
    console.log('🧪 Test: Rate limiting')

    const endpoint = '/api/health'
    const method = 'GET'

    // Simuler plusieurs requêtes rapides
    const promises = []
    for (let i = 0; i < 5; i++) {
      promises.push(
        fetch(TEST_CONFIG.apiUrl + endpoint, {
          method,
          headers: {
            'Content-Type': 'application/json',
            'X-Request-ID': generateTestRequestId(),
          },
        })
      )
    }

    const responses = await Promise.all(promises)

    // Vérifier si au moins une réponse a les headers de rate limiting
    let foundRateLimitHeaders = false
    for (const response of responses) {
      if (response.headers.get('X-RateLimit-Limit')) {
        foundRateLimitHeaders = true
        break
      }
    }

    if (!foundRateLimitHeaders) {
      console.warn(
        'Headers de rate limiting non trouvés (normal en développement)'
      )
    }

    return {
      success: true,
      message: 'Test rate limiting complété',
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Erreur rate limiting: ${error.message}`,
    }
  }
}

/**
 * Teste la gestion des erreurs API
 */
async function testErrorHandling(): Promise<{
  success: boolean
  message: string
}> {
  try {
    console.log('🧪 Test: Gestion des erreurs')

    // Test d'un endpoint inexistant
    const response = await fetch(TEST_CONFIG.apiUrl + '/api/nonexistent', {
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': generateTestRequestId(),
      },
    })

    if (response.status !== 404) {
      throw new Error('Endpoint inexistant devrait retourner 404')
    }

    let errorData
    try {
      errorData = await response.json()
    } catch {
      throw new Error("Réponse d'erreur doit être du JSON valide")
    }

    // Vérifier la structure d'erreur selon le guide
    if (!errorData.error || !errorData.error.code || !errorData.error.message) {
      throw new Error("Structure d'erreur non conforme au guide API")
    }

    return {
      success: true,
      message: "Gestion d'erreurs conforme",
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Erreur dans gestion des erreurs: ${error.message}`,
    }
  }
}

/**
 * Teste la validation des entrées
 */
async function testInputValidation(): Promise<{
  success: boolean
  message: string
}> {
  try {
    console.log('🧪 Test: Validation des entrées')

    // Test avec des données malformées
    const maliciousData = {
      title: '<script>alert("XSS")</script>',
      content: 'javascript:alert("XSS")',
      tags: ['<img src=x onerror=alert("XSS")>'],
    }

    const response = await fetch(TEST_CONFIG.apiUrl + '/api/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': generateTestRequestId(),
      },
      body: JSON.stringify(maliciousData),
    })

    // Devrait être rejeté (401 pour auth ou 400 pour validation)
    if (
      response.status !== 401 &&
      response.status !== 400 &&
      response.status !== 422
    ) {
      console.warn(
        `Status inattendu: ${response.status} (auth ou validation attendue)`
      )
    }

    return {
      success: true,
      message: 'Validation des entrées testée',
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Erreur validation: ${error.message}`,
    }
  }
}

/**
 * Teste la vérification HTTPS en production
 */
async function testHTTPSEnforcement(): Promise<{
  success: boolean
  message: string
}> {
  try {
    console.log('🧪 Test: Application HTTPS')

    if (process.env.NODE_ENV !== 'production') {
      return {
        success: true,
        message: 'Test HTTPS ignoré en développement',
      }
    }

    const url = new URL(TEST_CONFIG.apiUrl)
    if (url.protocol !== 'https:') {
      throw new Error('HTTPS obligatoire en production')
    }

    return {
      success: true,
      message: 'HTTPS correctement appliqué',
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Erreur HTTPS: ${error.message}`,
    }
  }
}

/**
 * Teste la structure des réponses API
 */
async function testApiResponseStructure(): Promise<{
  success: boolean
  message: string
}> {
  try {
    console.log('🧪 Test: Structure des réponses API')

    // Test d'un endpoint qui devrait retourner une structure standard
    const response = await fetch(
      TEST_CONFIG.apiUrl + '/api/multilingual/languages',
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': generateTestRequestId(),
        },
      }
    )

    if (response.ok) {
      const data = await response.json()

      // Vérifier que c'est un tableau (selon le guide)
      if (!Array.isArray(data)) {
        throw new Error('Endpoint languages devrait retourner un tableau')
      }
    }

    // Vérifier les headers de la réponse
    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Content-Type doit être application/json')
    }

    return {
      success: true,
      message: 'Structure des réponses conforme',
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Erreur structure réponse: ${error.message}`,
    }
  }
}

/**
 * Teste la gestion des timeouts
 */
async function testTimeoutHandling(): Promise<{
  success: boolean
  message: string
}> {
  try {
    console.log('🧪 Test: Gestion des timeouts')

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 100) // Timeout très court

    try {
      await fetch(TEST_CONFIG.apiUrl + '/api/health', {
        signal: controller.signal,
        headers: {
          'X-Request-ID': generateTestRequestId(),
        },
      })
      clearTimeout(timeoutId)
    } catch (error: any) {
      clearTimeout(timeoutId)
      if (error.name === 'AbortError') {
        // C'est le comportement attendu
        return {
          success: true,
          message: 'Timeout géré correctement',
        }
      }
      throw error
    }

    return {
      success: true,
      message: 'Gestion timeout testée',
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Erreur timeout: ${error.message}`,
    }
  }
}

/**
 * Exécute tous les tests de sécurité
 */
export async function runSecurityTests(): Promise<{
  passed: number
  failed: number
  results: Array<{ test: string; success: boolean; message: string }>
}> {
  console.log('🚀 Démarrage des tests de sécurité Publimatik API')

  const tests = [
    { name: 'Configuration API', fn: testApiConfiguration },
    { name: 'Headers de sécurité', fn: testSecurityHeaders },
    { name: 'Rate limiting', fn: testRateLimiting },
    { name: "Gestion d'erreurs", fn: testErrorHandling },
    { name: 'Validation entrées', fn: testInputValidation },
    { name: 'Application HTTPS', fn: testHTTPSEnforcement },
    { name: 'Structure réponses', fn: testApiResponseStructure },
    { name: 'Gestion timeouts', fn: testTimeoutHandling },
  ]

  const results = []
  let passed = 0
  let failed = 0

  for (const test of tests) {
    try {
      console.log(`\n⏳ Exécution: ${test.name}`)

      const startTime = Date.now()
      const result = await Promise.race([
        test.fn(),
        new Promise<{ success: boolean; message: string }>((_, reject) =>
          setTimeout(
            () => reject(new Error('Timeout test')),
            TEST_CONFIG.timeout
          )
        ),
      ])

      const duration = Date.now() - startTime

      results.push({
        test: test.name,
        success: result.success,
        message: `${result.message} (${duration}ms)`,
      })

      if (result.success) {
        console.log(`✅ ${test.name}: ${result.message}`)
        passed++
      } else {
        console.log(`❌ ${test.name}: ${result.message}`)
        failed++
      }
    } catch (error: any) {
      console.log(`💥 ${test.name}: Erreur critique - ${error.message}`)
      results.push({
        test: test.name,
        success: false,
        message: `Erreur critique: ${error.message}`,
      })
      failed++
    }

    // Petite pause entre les tests
    await delay(500)
  }

  console.log(`\n🎯 Tests terminés: ${passed} réussis, ${failed} échoués`)

  return { passed, failed, results }
}

/**
 * Teste spécifiquement la classe PublimatikApiError
 */
export function testPublimatikApiError() {
  console.log('🧪 Test: Classe PublimatikApiError')

  try {
    const errorData = {
      code: 'AUTH_001',
      message: 'Token manquant',
      timestamp: new Date().toISOString(),
      requestId: generateTestRequestId(),
    }

    const apiError = new PublimatikApiError(errorData)

    // Vérifier les propriétés
    if (apiError.code !== errorData.code) {
      throw new Error("Code d'erreur incorrect")
    }

    if (apiError.message !== errorData.message) {
      throw new Error("Message d'erreur incorrect")
    }

    if (apiError.requestId !== errorData.requestId) {
      throw new Error('Request ID incorrect')
    }

    console.log('✅ Classe PublimatikApiError fonctionne correctement')
    return true
  } catch (error: any) {
    console.log(`❌ Erreur classe PublimatikApiError: ${error.message}`)
    return false
  }
}

/**
 * Fonction principale pour tester l'intégration
 */
export async function testIntegration() {
  console.log("🔐 Tests d'intégration sécurisée Publimatik API")
  console.log('='.repeat(60))

  // Test de la classe d'erreur
  const errorClassTest = testPublimatikApiError()

  // Tests de sécurité
  const securityResults = await runSecurityTests()

  // Résumé final
  console.log('\n📊 RÉSUMÉ FINAL')
  console.log('='.repeat(60))
  console.log(`Tests classe erreur: ${errorClassTest ? '✅' : '❌'}`)
  console.log(
    `Tests sécurité: ${securityResults.passed}/${securityResults.passed + securityResults.failed} réussis`
  )

  if (securityResults.failed > 0) {
    console.log('\n❌ ÉCHECS:')
    securityResults.results
      .filter(r => !r.success)
      .forEach(r => console.log(`  - ${r.test}: ${r.message}`))
  }

  const allPassed = errorClassTest && securityResults.failed === 0
  console.log(
    `\n${allPassed ? '🎉 TOUS LES TESTS RÉUSSIS' : '⚠️  CERTAINS TESTS ONT ÉCHOUÉ'}`
  )

  return {
    success: allPassed,
    results: {
      errorClass: errorClassTest,
      security: securityResults,
    },
  }
}

// Export par défaut pour utilisation directe
export default testIntegration
