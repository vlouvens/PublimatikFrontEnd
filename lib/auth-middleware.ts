import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function requireAuth() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { subscription: true },
  })

  if (!user) {
    return NextResponse.json(
      { error: 'Utilisateur non trouvé' },
      { status: 404 }
    )
  }

  return { user, session }
}

export async function requireAdmin() {
  const authResult = await requireAuth()

  if (authResult instanceof NextResponse) {
    return authResult
  }

  const { user } = authResult

  if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return NextResponse.json(
      { error: 'Accès refusé - Droits administrateur requis' },
      { status: 403 }
    )
  }

  return authResult
}

export async function requireSuperAdmin() {
  const authResult = await requireAuth()

  if (authResult instanceof NextResponse) {
    return authResult
  }

  const { user } = authResult

  if (user.role !== 'SUPER_ADMIN') {
    return NextResponse.json(
      { error: 'Accès refusé - Droits super administrateur requis' },
      { status: 403 }
    )
  }

  return authResult
}

export function hasPermission(
  userRole: string,
  requiredRole: 'USER' | 'ADMIN' | 'SUPER_ADMIN'
): boolean {
  const roleHierarchy = {
    USER: 1,
    ADMIN: 2,
    SUPER_ADMIN: 3,
  }

  const userLevel = roleHierarchy[userRole as keyof typeof roleHierarchy] || 0
  const requiredLevel = roleHierarchy[requiredRole]

  return userLevel >= requiredLevel
}
