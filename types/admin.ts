export interface User {
  id: string
  name?: string | null
  email: string
  emailVerified?: Date | null
  image?: string | null
  role: 'USER' | 'ADMIN' | 'SUPER_ADMIN'
  isActive: boolean
  lastLoginAt?: Date | null
  createdAt: Date
  updatedAt: Date
  subscription?: Subscription | null
}

export interface Plan {
  id: string
  name: string
  displayName: string
  displayNameEn: string
  description: string
  descriptionEn: string
  price: number
  priceYearly?: number | null
  currency: string
  maxPosts: number
  maxScheduled: number
  maxPlatforms: number
  maxTeamMembers: number
  hasAnalytics: boolean
  hasAI: boolean
  hasAPI: boolean
  hasPriority: boolean
  isActive: boolean
  stripePriceId?: string | null
  stripePriceIdYearly?: string | null
  sortOrder: number
  createdAt: Date
  updatedAt: Date
  _count?: {
    subscriptions: number
  }
}

export interface Subscription {
  id: string
  userId: string
  planId?: string | null
  stripeCustomerId?: string | null
  stripePriceId?: string | null
  plan: string
  status: string
  currentPeriodEnd?: Date | null
  trialEnd?: Date | null
  cancelAtPeriodEnd: boolean
  createdAt: Date
  updatedAt: Date
  user?: User
  planRef?: Plan | null
}

export interface SystemSetting {
  id: string
  key: string
  value: string
  type: 'STRING' | 'NUMBER' | 'BOOLEAN' | 'JSON'
  description?: string | null
  category: 'GENERAL' | 'SECURITY' | 'FEATURES' | 'BILLING'
  isPublic: boolean
  createdAt: Date
  updatedAt: Date
}

export interface AuditLog {
  id: string
  userId?: string | null
  action: string
  resource: string
  resourceId?: string | null
  details?: string | null
  ipAddress?: string | null
  userAgent?: string | null
  createdAt: Date
}

export interface AdminStats {
  totalUsers: number
  activeUsers: number
  totalSubscriptions: number
  totalRevenue: number
  newUsersThisMonth: number
  churnRate: number
  mostPopularPlan: string
}

export interface UserFilters {
  role?: string
  status?: string
  plan?: string
  search?: string
  dateFrom?: string
  dateTo?: string
}

export interface PlanFormData {
  name: string
  displayName: string
  displayNameEn: string
  description: string
  descriptionEn: string
  price: number
  priceYearly?: number
  maxPosts: number
  maxScheduled: number
  maxPlatforms: number
  maxTeamMembers: number
  hasAnalytics: boolean
  hasAI: boolean
  hasAPI: boolean
  hasPriority: boolean
  isActive: boolean
  sortOrder: number
}
