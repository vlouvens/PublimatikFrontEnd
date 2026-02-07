export interface Post {
  id: string
  title: string
  content: string
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'FAILED' | 'ARCHIVED'
  platforms: string[] // Parsed from JSON string
  tags: string[] // Parsed from JSON string
  userId: string
  scheduledAt?: Date | null
  publishedAt?: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface User {
  id: string
  name?: string | null
  email: string
  emailVerified?: Date | null
  image?: string | null
  createdAt: Date
  updatedAt: Date
  subscription?: Subscription | null
}

export interface Subscription {
  id: string
  userId: string
  stripeCustomerId?: string | null
  stripePriceId?: string | null
  plan: 'STARTER' | 'PRO' | 'BUSINESS'
  status:
    | 'ACTIVE'
    | 'CANCELED'
    | 'INCOMPLETE'
    | 'INCOMPLETE_EXPIRED'
    | 'PAST_DUE'
    | 'TRIALING'
    | 'UNPAID'
  currentPeriodEnd?: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface ApiUsage {
  id: string
  userId: string
  endpoint: string
  requestCount: number
  createdAt: Date
}

export interface ContentTemplate {
  id: string
  title: string
  description?: string | null
  content: string
  category: string
  tags: string[] // Parsed from JSON string
  isPublic: boolean
  createdAt: Date
  updatedAt: Date
}

export interface DashboardStats {
  totalPosts: number
  postsThisMonth: number
  postsGrowth: number
  scheduledPosts: number
  publishedPostsThisMonth: number
  aiUsage: {
    used: number
    limit: number
    percentage: number
  }
  topPlatforms: Array<{
    platform: string
    count: number
  }>
  upcomingPosts: number
  plan: string
  planStatus: string
}

export interface CreatePostData {
  title: string
  content: string
  platforms: string[]
  tags: string[]
  scheduledAt?: Date | null
  status?: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED'
}

export interface UpdatePostData extends Partial<CreatePostData> {
  id: string
}

export interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  resource?: Post
  allDay?: boolean
}

export interface AISuggestion {
  id: string
  title: string
  content: string
  category: string
  platform: string[]
  tags: string[]
}

export interface AIFilters {
  industry: string
  tone: string
  platform: string[]
  count: number
}

export type Platform =
  | 'FACEBOOK'
  | 'INSTAGRAM'
  | 'TWITTER'
  | 'LINKEDIN'
  | 'YOUTUBE'
  | 'TIKTOK'
  | 'BLOG'
  | 'EMAIL'

export type PostStatus =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'PUBLISHED'
  | 'FAILED'
  | 'ARCHIVED'
