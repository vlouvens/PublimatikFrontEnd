// Configuration globale pour Recharts
// Désactive les animations automatiques qui peuvent causer des re-renders infinis

import { ResponsiveContainer } from 'recharts'

// Configuration par défaut pour tous les graphiques
export const CHART_CONFIG = {
  // Désactive les animations pour éviter les boucles infinites
  isAnimationActive: false,
  // Optimisations de performance
  syncId: undefined,
  throttleDelay: 16, // 60fps
} as const

// Style par défaut pour les tooltips
export const TOOLTIP_STYLE = {
  backgroundColor: 'white',
  border: 'none',
  borderRadius: '12px',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
} as const

// Configuration pour les axes
export const AXIS_CONFIG = {
  axisLine: false,
  tickLine: false,
  tick: { fill: '#6b7280', fontSize: 12 },
} as const

// Configuration pour la grille
export const GRID_CONFIG = {
  strokeDasharray: '3 3',
  stroke: '#f0f0f0',
} as const
