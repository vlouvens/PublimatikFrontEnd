// Validation frontend pour login/register
export function validateEmail(email: string): boolean {
  return /^[\w-.]+@[\w-]+\.[a-zA-Z]{2,}$/.test(email)
}

export function validatePassword(password: string): boolean {
  // Minimum 8 caractères, 1 majuscule, 1 minuscule, 1 chiffre
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)
}
