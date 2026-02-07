'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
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
import { PostModal as PostModalNew } from '@/components/dashboard/post-modal-new'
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
  SortDesc,
  MoreVertical,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Youtube,
  MessageSquare,
  Clock,
  Check,
  ChevronDown,
  Bell,
  AlertCircle,
  RefreshCw,
  PenTool,
  Image as ImageIcon,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { motion } from 'framer-motion'

interface Post {
  id: string
  title: string
  content: string
  scheduledAt: string
  status: string
  platform: string[]
  tags: string[]
  engagement?: number
  comments?: number
  author?: {
    name: string
    avatar: string
  }
}

export default function PostsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { t } = useGlobalLocale()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentPost, setCurrentPost] = useState<Post | null>(null)
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')

  useEffect(() => {
    console.log('[Posts] useEffect déclenché:', { status, hasSession: !!session })
    
    if (status === 'loading') {
      console.log('[Posts] Status en loading, attente...')
      return
    }
    
    if (!session) {
      console.log('[Posts] Aucune session détectée - chargement des données de démo')
      // Charger les données de démo même sans session
      setTimeout(() => {
        const mockPosts: Post[] = [
          {
            id: '1',
            title: 'Nouveautés produits été 2025',
            content: "Découvrez nos dernières innovations pour profiter pleinement de l'été ! #Innovation #Été2025",
            scheduledAt: '2025-07-25T10:00:00Z',
            status: 'SCHEDULED',
            platform: ['FACEBOOK', 'INSTAGRAM'],
            tags: ['produits', 'été', 'nouveauté'],
            engagement: 152,
            comments: 23,
            author: {
              name: 'Marie Dupont',
              avatar: '/avatars/marie.jpg',
            },
          },
          {
            id: '2',
            title: 'Conseils pour optimiser votre présence en ligne',
            content: 'Voici 5 astuces incontournables pour améliorer votre visibilité sur le web ! #Marketing #SEO',
            scheduledAt: '2025-07-20T14:30:00Z',
            status: 'PUBLISHED',
            platform: ['LINKEDIN', 'BLOG'],
            tags: ['marketing', 'conseils', 'SEO'],
            engagement: 89,
            comments: 12,
            author: {
              name: 'Jean Martin',
              avatar: '/avatars/jean.jpg',
            },
          },
        ]
        setPosts(mockPosts)
        setLoading(false)
        console.log('[Posts] Données de démo chargées:', mockPosts.length, 'posts')
      }, 500)
      return
    }
    
    console.log('[Posts] Session détectée, chargement des posts...')
    loadPosts()
  }, [session, status, router])

  const loadPosts = async () => {
    try {
      setLoading(true)
      console.log('[Posts] Début du chargement des posts...')
      
      // Simulation de chargement des posts depuis une API
      await new Promise(resolve => setTimeout(resolve, 1000))

      const mockPosts: Post[] = [
        {
          id: '1',
          title: 'Nouveautés produits été 2025',
          content:
            "Découvrez nos dernières innovations pour profiter pleinement de l'été ! #Innovation #Été2025",
          scheduledAt: '2025-07-25T10:00:00Z',
          status: 'SCHEDULED',
          platform: ['FACEBOOK', 'INSTAGRAM'],
          tags: ['produits', 'été', 'nouveauté'],
          engagement: 152,
          comments: 23,
          author: {
            name: 'Marie Dupont',
            avatar: '/avatars/marie.jpg',
          },
        },
        {
          id: '2',
          title: 'Conseils pour optimiser votre présence en ligne',
          content:
            'Voici 5 astuces incontournables pour améliorer votre visibilité sur le web ! #Marketing #SEO',
          scheduledAt: '2025-07-20T14:30:00Z',
          status: 'PUBLISHED',
          platform: ['LINKEDIN', 'BLOG'],
          tags: ['marketing', 'conseils', 'SEO'],
          engagement: 89,
          comments: 12,
          author: {
            name: 'Jean Martin',
            avatar: '/avatars/jean.jpg',
          },
        },
        {
          id: '3',
          title: 'Enquête satisfaction clients 2025',
          content:
            'Participez à notre enquête annuelle et aidez-nous à améliorer nos services ! #Feedback',
          scheduledAt: '2025-07-29T09:15:00Z',
          status: 'DRAFT',
          platform: ['EMAIL', 'FACEBOOK'],
          tags: ['enquête', 'satisfaction', 'clients'],
          author: {
            name: 'Marie Dupont',
            avatar: '/avatars/marie.jpg',
          },
        },
        {
          id: '4',
          title: 'Webinaire: Tendances Marketing 2026',
          content:
            'Inscrivez-vous à notre webinaire gratuit sur les tendances marketing à suivre en 2026. #Webinaire #Marketing2026',
          scheduledAt: '2025-08-05T16:00:00Z',
          status: 'SCHEDULED',
          platform: ['LINKEDIN', 'TWITTER', 'EMAIL'],
          tags: ['webinaire', 'marketing', 'tendances'],
          engagement: 45,
          comments: 0,
          author: {
            name: 'Sophie Bernard',
            avatar: '/avatars/sophie.jpg',
          },
        },
        {
          id: '5',
          title: 'Journée portes ouvertes',
          content:
            'Venez nous rencontrer lors de notre journée portes ouvertes le 15 août 2025 ! #JPO #Rencontre',
          scheduledAt: '2025-08-10T08:00:00Z',
          status: 'DRAFT',
          platform: ['FACEBOOK', 'INSTAGRAM', 'EMAIL'],
          tags: ['événement', 'portes ouvertes'],
          author: {
            name: 'Jean Martin',
            avatar: '/avatars/jean.jpg',
          },
        },
      ]

      setPosts(mockPosts)
    } catch (error) {
      console.error('Erreur lors du chargement des posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const openCreateModal = () => {
    setCurrentPost(null)
    setIsModalOpen(true)
  }

  const openEditModal = (post: Post) => {
    setCurrentPost(post)
    setIsModalOpen(true)
  }

  const handleSavePost = async () => {
    // Logique pour sauvegarder/modifier le post
    setIsModalOpen(false)
    await loadPosts() // Recharger les posts après sauvegarde
  }

  const deletePost = async (id: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce post ?')) return

    try {
      // Simulation de suppression
      setPosts(posts.filter(post => post.id !== id))
      // En production, appelez votre API
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const filterPosts = () => {
    let filteredPosts = [...posts]

    // Filtrer par statut
    if (filter !== 'all') {
      filteredPosts = filteredPosts.filter(post => post.status === filter)
    }

    // Recherche textuelle
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filteredPosts = filteredPosts.filter(
        post =>
          post.title.toLowerCase().includes(query) ||
          post.content.toLowerCase().includes(query) ||
          post.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    // Tri
    filteredPosts.sort((a, b) => {
      const dateA = new Date(a.scheduledAt).getTime()
      const dateB = new Date(b.scheduledAt).getTime()

      if (sortOrder === 'newest') {
        return dateB - dateA
      } else {
        return dateA - dateB
      }
    })

    return filteredPosts
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return <Badge className='bg-green-500 text-white'>Publié</Badge>
      case 'SCHEDULED':
        return <Badge className='bg-blue-500 text-white'>Planifié</Badge>
      case 'DRAFT':
        return <Badge className='bg-gray-500 text-white'>Brouillon</Badge>
      default:
        return <Badge className='bg-gray-500 text-white'>{status}</Badge>
    }
  }

  const getPlatformIcons = (platforms: string[]) => {
    const icons = {
      FACEBOOK: <Facebook className='h-4 w-4 text-blue-600' />,
      INSTAGRAM: <Instagram className='h-4 w-4 text-pink-600' />,
      TWITTER: <Twitter className='h-4 w-4 text-blue-400' />,
      LINKEDIN: <Linkedin className='h-4 w-4 text-blue-700' />,
      YOUTUBE: <Youtube className='h-4 w-4 text-red-600' />,
      BLOG: <PenTool className='h-4 w-4 text-purple-600' />,
      EMAIL: <MessageSquare className='h-4 w-4 text-green-600' />,
    }

    return (
      <div className='flex space-x-1'>
        {platforms.map((platform, index) => (
          <div key={index} className='p-1 rounded-full bg-gray-100'>
            {icons[platform as keyof typeof icons] || platform}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className='space-y-6 p-6 pb-16 pt-24'>
      <div className='flex justify-between items-center'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight'>Publications</h1>
          <p className='text-muted-foreground'>
            Gérez vos publications sur les réseaux sociaux
          </p>
        </div>

        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            onClick={openCreateModal}
            className='bg-gradient-to-r from-blue-600 to-indigo-600 shadow-md gap-2'
          >
            <Plus className='h-5 w-5' />
            <span>Nouveau Post</span>
          </Button>
        </motion.div>
      </div>

      <Card>
        <CardHeader className='pb-3'>
          <div className='flex flex-col sm:flex-row justify-between gap-4'>
            <Tabs defaultValue='all' className='w-full max-w-md'>
              <TabsList className='grid grid-cols-3'>
                <TabsTrigger value='all' onClick={() => setFilter('all')}>
                  Tous
                </TabsTrigger>
                <TabsTrigger
                  value='scheduled'
                  onClick={() => setFilter('SCHEDULED')}
                >
                  Planifiés
                </TabsTrigger>
                <TabsTrigger
                  value='published'
                  onClick={() => setFilter('PUBLISHED')}
                >
                  Publiés
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className='flex gap-2'>
              <div className='relative'>
                <Search className='absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4' />
                <Input
                  placeholder='Rechercher...'
                  className='pl-8 w-[200px]'
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>

              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger className='w-[130px]'>
                  <SelectValue placeholder='Trier par' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='newest'>Plus récent</SelectItem>
                  <SelectItem value='oldest'>Plus ancien</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className='flex justify-center py-8'>
              <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
            </div>
          ) : filterPosts().length === 0 ? (
            <div className='text-center py-8'>
              <div className='mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-100'>
                <FileText className='h-10 w-10 text-blue-600' />
              </div>
              <h3 className='mt-4 text-lg font-medium'>Aucun post trouvé</h3>
              <p className='mt-2 text-sm text-gray-500'>
                {searchQuery.trim()
                  ? "Essayez avec d'autres mots-clés"
                  : 'Commencez par créer votre premier post'}
              </p>
              <div className='mt-6'>
                <Button onClick={openCreateModal}>
                  <Plus className='mr-2 h-4 w-4' />
                  Créer un post
                </Button>
              </div>
            </div>
          ) : (
            <div className='space-y-4'>
              {filterPosts().map(post => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className='bg-white p-4 rounded-lg border shadow-sm hover:shadow-md transition-all'
                >
                  <div className='flex flex-col sm:flex-row justify-between gap-4'>
                    <div className='space-y-2 flex-grow'>
                      <div className='flex items-center gap-2'>
                        {getStatusBadge(post.status)}
                        {getPlatformIcons(post.platform)}
                      </div>

                      <h3 className='font-medium text-lg'>{post.title}</h3>

                      <p className='text-gray-500 line-clamp-2 text-sm'>
                        {post.content}
                      </p>

                      <div className='flex items-center gap-x-4 gap-y-2 flex-wrap text-xs text-gray-500 pt-1'>
                        <div className='flex items-center gap-1'>
                          <Calendar className='h-3 w-3' />
                          {format(
                            new Date(post.scheduledAt),
                            'dd MMM yyyy, HH:mm',
                            { locale: fr }
                          )}
                        </div>

                        {post.engagement !== undefined && (
                          <div className='flex items-center gap-1'>
                            <Eye className='h-3 w-3' />
                            {post.engagement} interactions
                          </div>
                        )}

                        {post.comments !== undefined && (
                          <div className='flex items-center gap-1'>
                            <MessageSquare className='h-3 w-3' />
                            {post.comments} commentaires
                          </div>
                        )}

                        {post.tags.length > 0 && (
                          <div className='flex flex-wrap items-center gap-1'>
                            {post.tags.map((tag, i) => (
                              <span
                                key={i}
                                className='bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full'
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className='flex sm:flex-col items-center sm:items-end gap-2 justify-end'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => openEditModal(post)}
                      >
                        <Edit className='h-4 w-4 mr-2' />
                        Modifier
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant='ghost' size='icon'>
                            <MoreVertical className='h-4 w-4' />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuItem onClick={() => deletePost(post.id)}>
                            <Trash2 className='h-4 w-4 mr-2 text-red-500' />
                            <span>Supprimer</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Share2 className='h-4 w-4 mr-2' />
                            <span>Partager</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <PostModalNew
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        post={currentPost}
        onSave={handleSavePost}
      />
    </div>
  )
}
