'use client'

import { useState, useEffect } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Lightbulb,
  Sparkles,
  Search,
  Filter,
  Heart,
  Copy,
  Download,
  Share2,
  Calendar,
  TrendingUp,
  Users,
  Target,
  Bookmark,
  Plus,
  RefreshCw,
  Zap,
} from 'lucide-react'
import { ErrorBoundary } from '@/components/ui/error-boundary'

interface Template {
  id: string
  title: string
  description: string
  category: string
  platform: string[]
  tags: string[]
  content: string
  imageUrl?: string
  likes: number
  downloads: number
  isLiked: boolean
  isBookmarked: boolean
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimatedTime: number // en minutes
}

interface InspirationCategory {
  id: string
  name: string
  description: string
  icon: string
  templateCount: number
}

export default function InspirationPage() {
  const [templates, setTemplates] = useState<Template[]>([])
  const [categories, setCategories] = useState<InspirationCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedPlatform, setSelectedPlatform] = useState('all')
  const [showGenerator, setShowGenerator] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      // Simuler un appel API
      await new Promise(resolve => setTimeout(resolve, 1000))

      const mockCategories: InspirationCategory[] = [
        {
          id: 'social-media',
          name: 'Réseaux Sociaux',
          description: 'Templates optimisés pour les réseaux sociaux',
          icon: '📱',
          templateCount: 45,
        },
        {
          id: 'email-marketing',
          name: 'Email Marketing',
          description: "Templates d'emails engageants",
          icon: '📧',
          templateCount: 32,
        },
        {
          id: 'blog-content',
          name: 'Contenu Blog',
          description: 'Articles et posts de blog',
          icon: '📝',
          templateCount: 28,
        },
        {
          id: 'video-scripts',
          name: 'Scripts Vidéo',
          description: 'Scripts pour vidéos et stories',
          icon: '🎥',
          templateCount: 18,
        },
        {
          id: 'ads-copy',
          name: 'Copies Publicitaires',
          description: 'Textes pour publicités',
          icon: '💼',
          templateCount: 25,
        },
        {
          id: 'newsletter',
          name: 'Newsletters',
          description: 'Templates de newsletters',
          icon: '📬',
          templateCount: 15,
        },
      ]

      const mockTemplates: Template[] = [
        {
          id: '1',
          title: 'Post LinkedIn Professionnel',
          description: 'Template pour partager des insights professionnels',
          category: 'social-media',
          platform: ['LinkedIn'],
          tags: ['professionnel', 'insights', 'leadership'],
          content: `🎯 [Titre accrocheur]

💡 [Insight principal en 1-2 phrases]

🔍 [Contexte ou explication]

💭 [Question ou réflexion pour engager]

#linkedin #professionnel #insights`,
          likes: 156,
          downloads: 89,
          isLiked: false,
          isBookmarked: false,
          difficulty: 'beginner',
          estimatedTime: 5,
        },
        {
          id: '2',
          title: 'Story Instagram Engageante',
          description: 'Template pour créer des stories qui convertissent',
          category: 'social-media',
          platform: ['Instagram'],
          tags: ['story', 'engagement', 'conversion'],
          content: `✨ [Hook accrocheur]

🎯 [Valeur ajoutée claire]

💡 [Conseil ou astuce]

📱 [Call-to-action]

#instagram #story #engagement`,
          likes: 234,
          downloads: 167,
          isLiked: true,
          isBookmarked: false,
          difficulty: 'intermediate',
          estimatedTime: 8,
        },
        {
          id: '3',
          title: 'Email de Bienvenue',
          description: "Template d'email de bienvenue pour nouveaux abonnés",
          category: 'email-marketing',
          platform: ['Email'],
          tags: ['bienvenue', 'onboarding', 'email'],
          content: `Objet: Bienvenue chez [Nom] ! 🎉

Bonjour [Prénom],

Merci de nous avoir rejoint ! 

Nous sommes ravis de vous compter parmi nos [clients/abonnés].

[Valeur ajoutée immédiate]

[Prochaines étapes]

Cordialement,
[Signature]`,
          likes: 98,
          downloads: 145,
          isLiked: false,
          isBookmarked: true,
          difficulty: 'beginner',
          estimatedTime: 10,
        },
        {
          id: '4',
          title: 'Article Blog SEO',
          description: "Structure d'article optimisé pour le SEO",
          category: 'blog-content',
          platform: ['Blog'],
          tags: ['seo', 'article', 'blog'],
          content: `# [Titre principal avec mot-clé]

## Introduction
[Accroche + contexte + promesse]

## [Section 1]
[Contenu détaillé]

## [Section 2]
[Contenu détaillé]

## [Section 3]
[Contenu détaillé]

## Conclusion
[Récapitulatif + call-to-action]

---
*Temps de lecture: X min*`,
          likes: 187,
          downloads: 203,
          isLiked: false,
          isBookmarked: false,
          difficulty: 'advanced',
          estimatedTime: 25,
        },
      ]

      setCategories(mockCategories)
      setTemplates(mockTemplates)
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredTemplates = templates.filter(template => {
    const matchesSearch =
      template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.tags.some(tag =>
        tag.toLowerCase().includes(searchQuery.toLowerCase())
      )

    const matchesCategory =
      selectedCategory === 'all' || template.category === selectedCategory
    const matchesPlatform =
      selectedPlatform === 'all' || template.platform.includes(selectedPlatform)

    return matchesSearch && matchesCategory && matchesPlatform
  })

  const handleLike = (templateId: string) => {
    setTemplates(prev =>
      prev.map(template =>
        template.id === templateId
          ? {
              ...template,
              isLiked: !template.isLiked,
              likes: template.isLiked ? template.likes - 1 : template.likes + 1,
            }
          : template
      )
    )
  }

  const handleBookmark = (templateId: string) => {
    setTemplates(prev =>
      prev.map(template =>
        template.id === templateId
          ? { ...template, isBookmarked: !template.isBookmarked }
          : template
      )
    )
  }

  const handleCopy = (template: Template) => {
    navigator.clipboard.writeText(template.content)
    // Afficher une notification de succès
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-800'
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800'
      case 'advanced':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'Débutant'
      case 'intermediate':
        return 'Intermédiaire'
      case 'advanced':
        return 'Avancé'
      default:
        return difficulty
    }
  }

  if (isLoading) {
    return (
      <div className='p-6 space-y-6'>
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold'>Inspiration & Templates</h1>
            <p className='text-gray-600 mt-1'>
              Découvrez des templates et générez du contenu créatif
            </p>
          </div>
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {[...Array(6)].map((_, i) => (
            <Card key={i} className='animate-pulse'>
              <CardContent className='p-6'>
                <div className='h-4 bg-gray-200 rounded mb-2'></div>
                <div className='h-8 bg-gray-200 rounded mb-4'></div>
                <div className='space-y-2'>
                  <div className='h-3 bg-gray-200 rounded'></div>
                  <div className='h-3 bg-gray-200 rounded w-2/3'></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className='p-6 space-y-6'>
        {/* En-tête */}
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold'>Inspiration & Templates</h1>
            <p className='text-gray-600 mt-1'>
              Découvrez des templates et générez du contenu créatif
            </p>
          </div>
          <div className='flex items-center gap-3'>
            <Button
              variant='outline'
              onClick={() => setShowGenerator(!showGenerator)}
            >
              <Sparkles className='w-4 h-4 mr-2' />
              Générateur IA
            </Button>
            <Button>
              <Plus className='w-4 h-4 mr-2' />
              Créer un template
            </Button>
          </div>
        </div>

        {/* Générateur IA */}
        {showGenerator && (
          <Card className='bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Zap className='w-5 h-5 text-purple-600' />
                Générateur de Contenu IA
              </CardTitle>
              <CardDescription>
                Générez du contenu personnalisé en quelques clics
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <div>
                  <label className='text-sm font-medium'>Type de contenu</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder='Sélectionnez un type' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='post'>Post réseau social</SelectItem>
                      <SelectItem value='email'>Email marketing</SelectItem>
                      <SelectItem value='blog'>Article de blog</SelectItem>
                      <SelectItem value='ad'>Publicité</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className='text-sm font-medium'>Ton</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder='Choisissez le ton' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='professional'>
                        Professionnel
                      </SelectItem>
                      <SelectItem value='casual'>Décontracté</SelectItem>
                      <SelectItem value='friendly'>Amical</SelectItem>
                      <SelectItem value='formal'>Formel</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className='text-sm font-medium'>Secteur</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder='Votre secteur' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='tech'>Technologie</SelectItem>
                      <SelectItem value='health'>Santé</SelectItem>
                      <SelectItem value='finance'>Finance</SelectItem>
                      <SelectItem value='education'>Éducation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className='text-sm font-medium'>
                  Sujet ou mots-clés
                </label>
                <Input placeholder='Décrivez votre contenu...' />
              </div>
              <div className='flex items-center gap-2'>
                <Button className='flex-1'>
                  <Sparkles className='w-4 h-4 mr-2' />
                  Générer du contenu
                </Button>
                <Button variant='outline'>
                  <RefreshCw className='w-4 h-4' />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filtres */}
        <div className='flex flex-col sm:flex-row gap-4'>
          <div className='flex-1'>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4' />
              <Input
                placeholder='Rechercher des templates...'
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className='pl-10'
              />
            </div>
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className='w-48'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>Toutes les catégories</SelectItem>
              {categories.map(category => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
            <SelectTrigger className='w-40'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>Toutes les plateformes</SelectItem>
              <SelectItem value='LinkedIn'>LinkedIn</SelectItem>
              <SelectItem value='Instagram'>Instagram</SelectItem>
              <SelectItem value='Facebook'>Facebook</SelectItem>
              <SelectItem value='Twitter'>Twitter</SelectItem>
              <SelectItem value='Email'>Email</SelectItem>
              <SelectItem value='Blog'>Blog</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Catégories */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {categories.map(category => (
            <Card
              key={category.id}
              className={`cursor-pointer hover:shadow-md transition-shadow ${
                selectedCategory === category.id ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => setSelectedCategory(category.id)}
            >
              <CardContent className='p-4'>
                <div className='flex items-center gap-3'>
                  <div className='text-2xl'>{category.icon}</div>
                  <div className='flex-1'>
                    <h3 className='font-semibold'>{category.name}</h3>
                    <p className='text-sm text-gray-600'>
                      {category.description}
                    </p>
                    <p className='text-xs text-gray-500 mt-1'>
                      {category.templateCount} templates
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Templates */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
          {filteredTemplates.map(template => (
            <Card
              key={template.id}
              className='hover:shadow-lg transition-shadow'
            >
              <CardHeader>
                <div className='flex items-start justify-between'>
                  <div className='flex-1'>
                    <CardTitle className='text-lg'>{template.title}</CardTitle>
                    <CardDescription className='mt-1'>
                      {template.description}
                    </CardDescription>
                  </div>
                  <div className='flex items-center gap-2'>
                    <Badge className={getDifficultyColor(template.difficulty)}>
                      {getDifficultyLabel(template.difficulty)}
                    </Badge>
                    <Badge variant='outline' className='text-xs'>
                      {template.estimatedTime} min
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Plateformes et tags */}
                <div>
                  <div className='flex flex-wrap gap-1 mb-2'>
                    {template.platform.map(platform => (
                      <Badge
                        key={platform}
                        variant='secondary'
                        className='text-xs'
                      >
                        {platform}
                      </Badge>
                    ))}
                  </div>
                  <div className='flex flex-wrap gap-1'>
                    {template.tags.map(tag => (
                      <Badge key={tag} variant='outline' className='text-xs'>
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Aperçu du contenu */}
                <div className='bg-gray-50 p-3 rounded-lg'>
                  <p className='text-sm text-gray-700 line-clamp-3'>
                    {template.content}
                  </p>
                </div>

                {/* Statistiques */}
                <div className='flex items-center justify-between text-sm text-gray-600'>
                  <div className='flex items-center gap-4'>
                    <div className='flex items-center gap-1'>
                      <Heart className='w-4 h-4' />
                      <span>{template.likes}</span>
                    </div>
                    <div className='flex items-center gap-1'>
                      <Download className='w-4 h-4' />
                      <span>{template.downloads}</span>
                    </div>
                  </div>
                  <div className='flex items-center gap-2'>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleLike(template.id)}
                      className={template.isLiked ? 'text-red-500' : ''}
                    >
                      <Heart
                        className={`w-4 h-4 ${template.isLiked ? 'fill-current' : ''}`}
                      />
                    </Button>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleBookmark(template.id)}
                      className={template.isBookmarked ? 'text-blue-500' : ''}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${template.isBookmarked ? 'fill-current' : ''}`}
                      />
                    </Button>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleCopy(template)}
                    >
                      <Copy className='w-4 h-4' />
                    </Button>
                    <Button variant='outline' size='sm'>
                      <Share2 className='w-4 h-4' />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Actions */}
        <div className='flex items-center justify-between'>
          <div className='text-sm text-gray-500'>
            {filteredTemplates.length} template(s) trouvé(s)
          </div>
          <div className='flex items-center gap-2'>
            <Button variant='outline' size='sm'>
              <Download className='w-4 h-4 mr-2' />
              Exporter la collection
            </Button>
            <Button variant='outline' size='sm'>
              <Filter className='w-4 h-4 mr-2' />
              Filtres avancés
            </Button>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
