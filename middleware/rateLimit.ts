// Middleware simple de rate limiting (frontend, pour les formulaires)
// Pour la vraie sécurité, implémenter côté backend (ex: express-rate-limit)

let lastSubmit = 0
const MIN_INTERVAL = 2000 // 2 secondes entre soumissions

export function canSubmit(): boolean {
  const now = Date.now()
  if (now - lastSubmit < MIN_INTERVAL) return false
  lastSubmit = now
  return true
}
