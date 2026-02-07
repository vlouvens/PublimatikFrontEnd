'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

import { PostModal } from '@/components/dashboard/post-modal'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Plus,
  FileText,
  Calendar,
  Share2,
  Edit,
  Trash2,
  Eye,
  Filter,
  Search,
} from 'lucide-react'
import { Input } from '@/components/ui/input'

interface Post {
  id: string
  title: string
  content: string
  scheduledAt: string
  status: string
  platform: string[]
  tags: string[]
  createdAt: string
  updatedAt: string
}

const statusConfig = {
  draft: { label: 'Brouillon', color: 'bg-gray-100 text-gray-800' },
  scheduled: { label: 'Planifié', color: 'bg-blue-100 text-blue-800' },
  published: { label: 'Publié', color: 'bg-green-100 text-green-800' },
  failed: { label: 'Échec', color: 'bg-red-100 text-red-800' },
}

const platformConfig = {
  facebook: { label: 'Facebook', color: 'bg-blue-500' },
  twitter: { label: 'Twitter', color: 'bg-sky-500' },
  linkedin: { label: 'LinkedIn', color: 'bg-blue-700' },
  instagram: { label: 'Instagram', color: 'bg-pink-500' },
}

export default function PostsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const [posts, setPosts] = useState<Post[]>([])
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/login')
      return
    }
    fetchPosts()
  }, [session, status, router])

  useEffect(() => {
    filterPosts()
  }, [posts, searchTerm, statusFilter])

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts')
      if (response.ok) {
        const data = await response.json()
        // L'API retourne { posts: [...], pagination: {...} }
        setPosts(data.posts || [])
      }
    } catch (error) {
      console.error('Erreur lors du chargement des posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterPosts = () => {
    // Vérification que posts est bien un tableau
    if (!Array.isArray(posts)) {
      setFilteredPosts([])
      return
    }

    let filtered = posts

    if (searchTerm) {
      filtered = filtered.filter(
        post =>
          post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
          post.tags.some(tag =>
            tag.toLowerCase().includes(searchTerm.toLowerCase())
          )
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(post => post.status === statusFilter)
    }

    setFilteredPosts(filtered)
  }

  const handleDeletePost = async (postId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce post ?')) return

    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        fetchPosts()
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const handleEditPost = (post: Post) => {
    setSelectedPost(post)
    setIsPostModalOpen(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (status === 'loading' || loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600'></div>
      </div>
    )
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900 flex items-center'>
            <FileText className='h-8 w-8 text-blue-600 mr-3' />
            Mes Publications
          </h1>
          <p className='mt-1 text-sm text-gray-500'>
            Gérez tous vos contenus et publications
          </p>
        </div>
        <div className='mt-4 sm:mt-0'>
          <Button onClick={() => setIsPostModalOpen(true)}>
            <Plus className='h-4 w-4 mr-2' />
            Nouveau Posts
          </Button>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className='flex flex-col sm:flex-row sm:items-center gap-4 bg-white p-4 rounded-lg shadow'>
        <div className='flex-1'>
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4' />
            <Input
              placeholder='Rechercher par titre, contenu ou tags...'
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className='pl-10'
            />
          </div>
        </div>
        <div className='flex items-center gap-2'>
          <Filter className='h-4 w-4 text-gray-400' />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            aria-label='Filtrer par statut'
            className='border border-gray-300 rounded-md px-3 py-2 text-sm'
          >
            <option value='all'>Tous les statuts</option>
            <option value='draft'>Brouillons</option>
            <option value='scheduled'>Planifiés</option>
            <option value='published'>Publiés</option>
            <option value='failed'>Échecs</option>
          </select>
        </div>
      </div>

      {/* Statistiques */}
      <div className='grid grid-cols-1 sm:grid-cols-4 gap-4'>
        {Object.entries(statusConfig).map(([status, config]) => (
          <Card key={status} className='p-4'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-gray-600'>
                  {config.label}
                </p>
                <p className='text-2xl font-bold text-gray-900'>
                  {Array.isArray(posts)
                    ? posts.filter(post => post.status === status).length
                    : 0}
                </p>
              </div>
              <div
                className={`w-3 h-3 rounded-full ${config.color.split(' ')[0]}`}
              ></div>
            </div>
          </Card>
        ))}
      </div>

      {/* Liste des posts */}
      <div className='space-y-4'>
        {filteredPosts.length === 0 ? (
          <Card className='p-8 text-center'>
            <FileText className='h-12 w-12 text-gray-400 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-900 mb-2'>
              {Array.isArray(posts) && posts.length === 0
                ? 'Aucun post créé'
                : 'Aucun post trouvé'}
            </h3>
            <p className='text-gray-500 mb-4'>
              {Array.isArray(posts) && posts.length === 0
                ? 'Commencez par créer votre premier post'
                : 'Essayez de modifier vos critères de recherche'}
            </p>
            {Array.isArray(posts) && posts.length === 0 && (
              <Button onClick={() => setIsPostModalOpen(true)}>
                <Plus className='h-4 w-4 mr-2' />
                Créer un post
              </Button>
            )}
          </Card>
        ) : (
          filteredPosts.map(post => (
            <Card key={post.id} className='p-6'>
              <div className='flex items-start justify-between'>
                <div className='flex-1'>
                  <div className='flex items-center gap-3 mb-2'>
                    <h3 className='text-lg font-medium text-gray-900'>
                      {post.title}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${statusConfig[post.status as keyof typeof statusConfig]?.color}`}
                    >
                      {
                        statusConfig[post.status as keyof typeof statusConfig]
                          ?.label
                      }
                    </span>
                  </div>

                  <p className='text-gray-600 mb-3 line-clamp-2'>
                    {post.content}
                  </p>

                  <div className='flex items-center gap-4 text-sm text-gray-500'>
                    <div className='flex items-center gap-1'>
                      <Calendar className='h-4 w-4' />
                      {post.scheduledAt
                        ? formatDate(post.scheduledAt)
                        : 'Non planifié'}
                    </div>

                    <div className='flex items-center gap-1'>
                      <Share2 className='h-4 w-4' />
                      <div className='flex gap-1'>
                        {post.platform.map(platform => (
                          <span
                            key={platform}
                            className={`w-2 h-2 rounded-full ${platformConfig[platform as keyof typeof platformConfig]?.color || 'bg-gray-400'}`}
                            title={
                              platformConfig[
                                platform as keyof typeof platformConfig
                              ]?.label || platform
                            }
                          ></span>
                        ))}
                      </div>
                    </div>

                    {post.tags.length > 0 && (
                      <div className='flex gap-1'>
                        {post.tags.slice(0, 3).map(tag => (
                          <span
                            key={tag}
                            className='bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs'
                          >
                            #{tag}
                          </span>
                        ))}
                        {post.tags.length > 3 && (
                          <span className='text-gray-400 text-xs'>
                            +{post.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className='flex items-center gap-2 ml-4'>
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={() => handleEditPost(post)}
                  >
                    <Edit className='h-4 w-4' />
                  </Button>
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={() => handleDeletePost(post.id)}
                    className='text-red-600 hover:text-red-700'
                  >
                    <Trash2 className='h-4 w-4' />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Modal de création/édition de post */}
      {isPostModalOpen && (
        <PostModal
          isOpen={isPostModalOpen}
          onClose={() => {
            setIsPostModalOpen(false)
            setSelectedPost(null)
          }}
          onSave={() => {
            setIsPostModalOpen(false)
            setSelectedPost(null)
            fetchPosts()
          }}
          post={selectedPost}
        />
      )}
    </div>
  )
}
