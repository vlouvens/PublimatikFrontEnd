'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { PostModal } from '@/components/dashboard/post-modal'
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
  DRAFT: { label: 'Brouillon', color: 'bg-gray-100 text-gray-800' },
  SCHEDULED: { label: 'Planifié', color: 'bg-blue-100 text-blue-800' },
  PUBLISHED: { label: 'Publié', color: 'bg-green-100 text-green-800' },
  FAILED: { label: 'Échec', color: 'bg-red-100 text-red-800' },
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
      setLoading(true)
      const response = await fetch('/api/posts')
      if (response.ok) {
        const data = await response.json()
        // L'API retourne { posts: [...], pagination: {...} }
        const postsArray = data.posts || []
        setPosts(postsArray)
      } else {
        console.error(
          'Erreur lors de la récupération des posts:',
          response.statusText
        )
        setPosts([])
      }
    } catch (error) {
      console.error('Erreur lors du chargement des posts:', error)
      setPosts([])
    } finally {
      setLoading(false)
    }
  }

  const filterPosts = () => {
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
          (post.tags &&
            post.tags.some(tag =>
              tag.toLowerCase().includes(searchTerm.toLowerCase())
            ))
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
      } else {
        console.error('Erreur lors de la suppression:', response.statusText)
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const handleEditPost = (post: Post) => {
    setSelectedPost(post)
    setIsPostModalOpen(true)
  }

  const handlePostSaved = () => {
    setIsPostModalOpen(false)
    setSelectedPost(null)
    fetchPosts()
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
    <div className='space-y-8'>
      {/* Header */}
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 flex items-center gap-2'>
            <FileText className='w-8 h-8 text-blue-600' />
            Tous mes Posts
          </h1>
          <p className='text-gray-600 mt-2'>
            Gérez tous vos contenus en un seul endroit
          </p>
        </div>
        <Button
          onClick={() => setIsPostModalOpen(true)}
          className='bg-blue-600 hover:bg-blue-700 shadow-lg'
        >
          <Plus className='w-5 h-5 mr-2' />
          Nouveau Posts
        </Button>
      </div>

      {/* Filters */}
      <Card className='p-6'>
        <div className='flex flex-col lg:flex-row gap-4'>
          <div className='flex-1 relative'>
            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400' />
            <Input
              placeholder='Rechercher dans les posts...'
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className='pl-10'
            />
          </div>
          <div className='flex items-center gap-2'>
            <Filter className='h-4 w-4 text-gray-400' />
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              aria-label='Filtrer par statut'
              className='border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
            >
              <option value='all'>Tous les statuts</option>
              <option value='DRAFT'>Brouillons</option>
              <option value='SCHEDULED'>Planifiés</option>
              <option value='PUBLISHED'>Publiés</option>
              <option value='FAILED'>Échecs</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Stats cards */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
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

      {/* Posts List */}
      <div className='space-y-4'>
        {loading ? (
          <div className='flex items-center justify-center py-12'>
            <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
          </div>
        ) : filteredPosts.length === 0 ? (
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
            <Card
              key={post.id}
              className='p-6 hover:shadow-lg transition-shadow'
            >
              <div className='flex items-start justify-between'>
                <div className='flex-1'>
                  <div className='flex items-center gap-3 mb-2'>
                    <h3 className='text-lg font-medium text-gray-900'>
                      {post.title}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        statusConfig[post.status as keyof typeof statusConfig]
                          ?.color || 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {statusConfig[post.status as keyof typeof statusConfig]
                        ?.label || post.status}
                    </span>
                  </div>

                  <p className='text-gray-600 mb-3 line-clamp-2'>
                    {post.content}
                  </p>

                  <div className='flex items-center gap-4 text-sm text-gray-500'>
                    <div className='flex items-center gap-1'>
                      <Calendar className='h-4 w-4' />
                      <span>{formatDate(post.scheduledAt)}</span>
                    </div>
                    {post.platform && post.platform.length > 0 && (
                      <div className='flex items-center gap-1'>
                        <Share2 className='h-4 w-4' />
                        <div className='flex gap-1'>
                          {post.platform.map(platform => (
                            <span
                              key={platform}
                              className={`px-2 py-1 rounded text-xs text-white ${
                                platformConfig[
                                  platform as keyof typeof platformConfig
                                ]?.color || 'bg-gray-500'
                              }`}
                            >
                              {platformConfig[
                                platform as keyof typeof platformConfig
                              ]?.label || platform}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className='flex items-center gap-2 ml-4'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => handleEditPost(post)}
                  >
                    <Edit className='h-4 w-4' />
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => handleDeletePost(post.id)}
                    className='text-red-600 hover:text-red-700 hover:bg-red-50'
                  >
                    <Trash2 className='h-4 w-4' />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Post Modal */}
      <PostModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onSave={handlePostSaved}
        post={selectedPost}
      />
    </div>
  )
}
