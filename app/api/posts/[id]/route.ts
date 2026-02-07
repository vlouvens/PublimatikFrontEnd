import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession()

    if (!session?.user?.email) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    })

    if (!user) {
      return NextResponse.json(
        { message: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    const post = await prisma.post.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    if (!post) {
      return NextResponse.json({ message: 'Post non trouvé' }, { status: 404 })
    }

    return NextResponse.json(post)
  } catch (error) {
    console.error('Get post error:', error)
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession()

    if (!session?.user?.email) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    })

    if (!user) {
      return NextResponse.json(
        { message: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    const { title, content, excerpt, scheduledAt, platform, tags, status } =
      await request.json()

    // Validation
    if (!title || !content || !scheduledAt) {
      return NextResponse.json(
        { message: 'Titre, contenu et date de planification sont requis' },
        { status: 400 }
      )
    }

    const existingPost = await prisma.post.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
    })

    if (!existingPost) {
      return NextResponse.json({ message: 'Post non trouvé' }, { status: 404 })
    }

    const post = await prisma.post.update({
      where: { id: params.id },
      data: {
        title,
        content,
        scheduledAt: new Date(scheduledAt),
        platforms: JSON.stringify(platform || []),
        tags: JSON.stringify(tags || []),
        status: status || existingPost.status,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    return NextResponse.json(post)
  } catch (error) {
    console.error('Update post error:', error)
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession()

    if (!session?.user?.email) {
      return NextResponse.json({ message: 'Non autorisé' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    })

    if (!user) {
      return NextResponse.json(
        { message: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    const existingPost = await prisma.post.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
    })

    if (!existingPost) {
      return NextResponse.json({ message: 'Post non trouvé' }, { status: 404 })
    }

    await prisma.post.delete({
      where: { id: params.id },
    })

    return NextResponse.json(
      { message: 'Post supprimé avec succès' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Delete post error:', error)
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}
