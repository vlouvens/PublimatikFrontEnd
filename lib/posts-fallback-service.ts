import { PostDto, PostState } from '@/types/posts'

// Données de démo pour éviter le loading infini
const DEMO_POSTS: PostDto[] = [
  {
    id: '1',
    content: 'Découvrez notre nouvelle approche du marketing digital qui révolutionne la façon dont nous connectons avec notre audience. Stratégies innovantes et résultats exceptionnels.',
    title: 'Nouvelle campagne marketing digital',
    state: 'Published' as PostState,
    platforms: ['Facebook', 'LinkedIn'],
    mediaFiles: [],
    tags: ['marketing', 'digital'],
    priority: 1,
    requiresApproval: false,
    createdAt: '2024-01-15T14:30:00Z',
    updatedAt: '2024-01-15T14:30:00Z',
    scheduledFor: '2024-01-15T14:30:00Z',
    publishedAt: '2024-01-15T14:30:00Z',
    createdBy: 'user-1',
  },
  {
    id: '2',
    content: "Explorez les dernières tendances qui façonnent l'industrie du marketing de contenu cette année. Des insights précieux pour votre stratégie.",
    title: 'Les tendances du content marketing 2024',
    state: 'Scheduled' as PostState,
    platforms: ['Twitter', 'Instagram'],
    mediaFiles: [],
    tags: ['marketing', 'tendances'],
    priority: 2,
    requiresApproval: false,
    createdAt: '2024-01-20T16:00:00Z',
    updatedAt: '2024-01-20T16:00:00Z',
    scheduledFor: '2024-01-20T16:00:00Z',
    createdBy: 'user-1',
  },
  {
    id: '3',
    content: 'Comment optimiser vos contenus sociaux pour le référencement naturel et maximiser votre visibilité en ligne.',
    title: 'Guide SEO pour les réseaux sociaux',
    state: 'Draft' as PostState,
    platforms: ['LinkedIn'],
    mediaFiles: [],
    tags: ['seo', 'sociaux'],
    priority: 3,
    requiresApproval: true,
    createdAt: '2024-01-25T10:00:00Z',
    updatedAt: '2024-01-25T10:00:00Z',
    createdBy: 'user-1',
  },
  {
    id: '4',
    content: "Rejoignez-nous pour notre événement exclusif ! Découvrez nos nouveaux services et rencontrez notre équipe d'experts.",
    title: 'Événement exclusif - Portes ouvertes',
    state: 'Failed' as PostState,
    platforms: ['Facebook', 'Instagram'],
    mediaFiles: [],
    tags: ['événement'],
    priority: 1,
    requiresApproval: false,
    createdAt: '2024-01-18T12:00:00Z',
    updatedAt: '2024-01-18T12:00:00Z',
    scheduledFor: '2024-01-18T12:00:00Z',
    createdBy: 'user-1',
  },
]

// Service de fallback qui simule l'API
export class PostsFallbackService {
  async getPosts() {
    // Simuler un délai de chargement
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    return {
      data: DEMO_POSTS,
      pagination: {
        currentPage: 1,
        pageSize: 20,
        totalItems: DEMO_POSTS.length,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      }
    }
  }

  async getStats() {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    return {
      totalPosts: 4,
      publishedPosts: 1,
      scheduledPosts: 1,
      draftPosts: 1,
      failedPosts: 1,
      engagementRate: 0.85,
      averageLikes: 45,
      averageComments: 12,
      averageShares: 8
    }
  }

  async getPopularTags(limit = 20) {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    return [
      { tag: 'marketing', count: 2, popularity: 0.9 },
      { tag: 'digital', count: 1, popularity: 0.8 },
      { tag: 'tendances', count: 1, popularity: 0.7 },
      { tag: 'seo', count: 1, popularity: 0.6 },
      { tag: 'sociaux', count: 1, popularity: 0.5 },
      { tag: 'événement', count: 1, popularity: 0.4 }
    ]
  }
}

export const postsFallbackService = new PostsFallbackService()
