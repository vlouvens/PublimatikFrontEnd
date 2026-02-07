'use client'

// Export un objet fictif car l'implémentation originale n'est pas disponible
export const useToast = () => {
  return {
    toast: ({ title, description, variant }: any) => {
      // Console pour debug en développement
      if (process.env.NODE_ENV === 'development') {
        console.log(`Toast: ${title} - ${description} (${variant})`)
      }
    },
  }
}

// Fonction toast simple pour l'export direct
export const toast = ({
  title,
  description,
  variant,
}: {
  title?: string
  description?: string
  variant?: string
}) => {
  // Console pour debug en développement
  if (process.env.NODE_ENV === 'development') {
    console.log(`Toast: ${title} - ${description} (${variant})`)
  }
}
