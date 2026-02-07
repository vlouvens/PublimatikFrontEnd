/**
 * Service de diagnostic et test pour l'API sur port 5080
 * Outil expert pour validation et debugging
 */

import API_CONFIG from './api-config'

export class APIDiagnosticService {
  private static instance: APIDiagnosticService
  
  static getInstance(): APIDiagnosticService {
    if (!APIDiagnosticService.instance) {
      APIDiagnosticService.instance = new APIDiagnosticService()
    }
    return APIDiagnosticService.instance
  }
  
  /**
   * Test de connectivité complet vers l'API backend
   */
  async testBackendConnectivity(): Promise<{
    success: boolean
    details: any
    recommendations: string[]
  }> {
    const results = {
      success: false,
      details: {} as any,
      recommendations: [] as string[]
    }
    
    try {
      // 1. Vérification de la configuration
      results.details.config = {
        mode: API_CONFIG.AUTH_MODE,
        backendUrl: API_CONFIG.BACKEND_BASE_URL,
        timeout: API_CONFIG.TIMEOUT,
        valid: API_CONFIG.validate()
      }
      
      if (!API_CONFIG.validate()) {
        results.recommendations.push('Corriger la configuration dans .env.local')
        return results
      }
      
      // 2. Test de connectivité réseau
      const connectivityTest = await this.testNetworkConnectivity()
      results.details.connectivity = connectivityTest
      
      if (!connectivityTest.success) {
        results.recommendations.push('Vérifier que le serveur backend est démarré sur le port 5080')
        results.recommendations.push('Vérifier la configuration réseau et firewall')
        return results
      }
      
      // 3. Test de l'endpoint d'authentification
      const authTest = await this.testAuthEndpoint()
      results.details.auth = authTest
      
      if (!authTest.success) {
        results.recommendations.push('Vérifier la configuration de l\'API d\'authentification')
        results.recommendations.push('Contrôler les logs du serveur backend')
      }
      
      results.success = connectivityTest.success && authTest.success
      
      if (results.success) {
        results.recommendations.push('✅ Configuration optimale - Backend prêt')
      }
      
    } catch (error: any) {
      results.details.error = {
        message: error.message,
        code: error.code,
        stack: error.stack
      }
      results.recommendations.push('Erreur critique - Vérifier les logs détaillés')
    }
    
    return results
  }
  
  /**
   * Test de connectivité réseau basique
   */
  private async testNetworkConnectivity(): Promise<{ success: boolean; details: any }> {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000)
      
      const response = await fetch(`${API_CONFIG.BACKEND_BASE_URL}/health`, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'Accept': 'application/json'
        }
      })
      
      clearTimeout(timeoutId)
      
      return {
        success: response.status < 500,
        details: {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries())
        }
      }
    } catch (error: any) {
      return {
        success: false,
        details: {
          error: error.message,
          code: error.code,
          type: error.name
        }
      }
    }
  }
  
  /**
   * Test de l'endpoint d'authentification
   */
  private async testAuthEndpoint(): Promise<{ success: boolean; details: any }> {
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'invalid'
        })
      })
      
      const data = await response.json().catch(() => ({}))
      
      return {
        success: response.status === 401 || response.status === 400, // Réponse attendue pour de mauvais identifiants
        details: {
          status: response.status,
          statusText: response.statusText,
          data,
          expectedStatus: [400, 401] // Ces codes indiquent que l'endpoint fonctionne
        }
      }
    } catch (error: any) {
      return {
        success: false,
        details: {
          error: error.message,
          code: error.code
        }
      }
    }
  }
  
  /**
   * Génère un rapport de diagnostic complet
   */
  async generateDiagnosticReport(): Promise<string> {
    const diagnostic = await this.testBackendConnectivity()
    
    let report = `
🔍 RAPPORT DE DIAGNOSTIC API - PORT 5080
========================================

📊 Configuration:
- Mode: ${diagnostic.details.config?.mode || 'N/A'}
- Backend URL: ${diagnostic.details.config?.backendUrl || 'N/A'}
- Timeout: ${diagnostic.details.config?.timeout || 'N/A'}ms
- Configuration valide: ${diagnostic.details.config?.valid ? '✅' : '❌'}

🌐 Connectivité réseau:
- Status: ${diagnostic.details.connectivity?.success ? '✅' : '❌'}
- Détails: ${JSON.stringify(diagnostic.details.connectivity?.details || {}, null, 2)}

🔐 Test d'authentification:
- Status: ${diagnostic.details.auth?.success ? '✅' : '❌'}
- Détails: ${JSON.stringify(diagnostic.details.auth?.details || {}, null, 2)}

💡 Recommandations:
${diagnostic.recommendations.map(rec => `- ${rec}`).join('\n')}

📋 Résultat global: ${diagnostic.success ? '✅ SUCCÈS' : '❌ ÉCHEC'}
`
    
    return report
  }
}

export const apiDiagnostic = APIDiagnosticService.getInstance()
