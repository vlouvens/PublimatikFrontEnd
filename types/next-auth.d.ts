import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
  interface User {
    id: string
    email: string
    name?: string
    image?: string
    role?: string
    plan?: string
    company?: string
    subscription?: {
      id: string
      plan: string
      status: string
      currentPeriodEnd?: Date
    }
  }

  interface Session {
    user: {
      id: string
      email: string
      name?: string
      image?: string
      role?: string
      plan?: string
      company?: string
      subscription?: {
        id: string
        plan: string
        status: string
        currentPeriodEnd?: Date
      }
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    email: string
    name?: string
    image?: string
    role?: string
    plan?: string
    company?: string
    subscription?: {
      id: string
      plan: string
      status: string
      currentPeriodEnd?: Date
    }
  }
}
