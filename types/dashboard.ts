import { Event } from 'react-big-calendar'

// Types partagés pour le dashboard
export interface Post {
  id: string
  title: string
  content: string
  scheduledAt: string
  status: string
  platform: string[]
  tags: string[]
}

export interface CalendarEvent extends Event {
  id: string
  start: Date
  end: Date
  resource?: {
    status: string
    platform: string[]
    content: string
  }
}

export interface DashboardStats {
  totalPosts: number
  scheduledPosts: number
  publishedPosts: number
  draftPosts: number
}
