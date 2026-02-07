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
import { Badge } from '@/components/ui/badge'
import { PostModal } from '@/components/dashboard/post-modal-new'
import {
  Search,
  Filter,
  Grid,
  List,
  Plus,
  Star,
  Heart,
  Eye,
  Copy,
  MoreVertical,
  Layout,
  Trash2,
  Copy as CopyIcon,
  Edit,
  Download,
  X,
} from 'lucide-react'

interface Template {
  id: string
  title: string
  description: string
  content: string // Contenu pré-défini du template
  category: string
  platform: string[]
  thumbnail: string
  isPopular: boolean
  isFavorite: boolean
  uses: number
  rating: number
  tags: string[]
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([
    {
      id: '1',
      title: 'Post promotionnel moderne',
      description: 'Template élégant pour promouvoir vos produits avec style',
      content:
        '🚀 Découvrez notre nouvelle collection !\n\n✨ Des produits innovants qui vont révolutionner votre quotidien\n\n🎯 Offre limitée - Profitez-en maintenant !\n\n#Innovation #NouveauProduit #OffreLimitée',
      category: 'Marketing',
      platform: ['Instagram', 'Facebook'],
      thumbnail: '',
      isPopular: true,
      isFavorite: false,
      uses: 1250,
      rating: 4.8,
      tags: ['promotion', 'produit', 'vente'],
    },
    {
      id: '2',
      title: 'Citation inspirante',
      description: 'Format parfait pour partager des citations motivantes',
      content:
        "💫 \"Le succès, c'est d'aller d'échec en échec sans perdre son enthousiasme.\"\n\n- Winston Churchill\n\n🌟 Quelle citation vous inspire le plus ? Partagez-la en commentaire !\n\n#Motivation #Citations #Inspiration #Succès",
      category: 'Inspiration',
      platform: ['LinkedIn', 'Instagram'],
      thumbnail: '',
      isPopular: false,
      isFavorite: true,
      uses: 856,
      rating: 4.6,
      tags: ['citation', 'motivation', 'inspiration'],
    },
    {
      id: '3',
      title: 'Tutoriel étape par étape',
      description: 'Template carrousel pour expliquer des processus',
      content:
        "📚 TUTORIEL : Comment optimiser votre profil professionnel\n\n👉 Étape 1 : Photo de profil professionnelle\n👉 Étape 2 : Titre accrocheur et descriptif\n👉 Étape 3 : Résumé convaincant\n👉 Étape 4 : Expériences détaillées\n👉 Étape 5 : Compétences clés\n\n💡 Appliquez ces conseils dès aujourd'hui !\n\n#Tutoriel #ProfilProfessionnel #Conseils",
      category: 'Éducation',
      platform: ['Instagram', 'LinkedIn'],
      thumbnail: '',
      isPopular: true,
      isFavorite: false,
      uses: 2100,
      rating: 4.9,
      tags: ['tutoriel', 'éducation', 'carrousel'],
    },
    {
      id: '4',
      title: 'Annonce événement',
      description: 'Design accrocheur pour vos événements',
      content:
        '🎉 ÉVÉNEMENT SPÉCIAL 🎉\n\n📅 Date : [Date de votre événement]\n📍 Lieu : [Lieu de votre événement]\n⏰ Heure : [Heure de début]\n\n🎯 Au programme :\n• [Point 1]\n• [Point 2]\n• [Point 3]\n\n🎟️ Inscriptions : [Lien ou contact]\n\n#Événement #Workshop #Formation',
      category: 'Événement',
      platform: ['Facebook', 'LinkedIn'],
      thumbnail: '',
      isPopular: false,
      isFavorite: false,
      uses: 450,
      rating: 4.3,
      tags: ['événement', 'annonce', 'workshop'],
    },
    {
      id: '5',
      title: 'Behind the scenes',
      description: 'Montrez les coulisses de votre entreprise',
      content:
        "🎬 DANS LES COULISSES...\n\n👀 Aujourd'hui, on vous emmène découvrir notre processus de création !\n\n✨ De l'idée initiale au produit fini, chaque étape compte\n\n👥 Notre équipe passionnée travaille dur pour vous offrir le meilleur\n\n❤️ Merci de faire partie de cette aventure !\n\n#BehindTheScenes #Équipe #Processus #Passion",
      category: 'Lifestyle',
      platform: ['Instagram', 'TikTok'],
      thumbnail: '',
      isPopular: false,
      isFavorite: true,
      uses: 680,
      rating: 4.5,
      tags: ['coulisses', 'équipe', 'processus'],
    },
    {
      id: '6',
      title: 'Question engagement',
      description: "Boostez l'interaction avec vos followers",
      content:
        '🤔 QUESTION DU JOUR\n\n💭 Nous aimerions connaître votre avis !\n\n❓ [Votre question ici]\n\nA) [Option A]\nB) [Option B]\nC) [Option C]\n\n👇 Répondez en commentaire et taguez un ami !\n\n#Question #Engagement #Communauté',
      category: 'Engagement',
      platform: ['Instagram', 'Facebook'],
      thumbnail: '',
      isPopular: true,
      isFavorite: false,
      uses: 890,
      rating: 4.4,
      tags: ['question', 'engagement', 'interaction'],
    },
    {
      id: '6',
      title: 'Témoignage client',
      description: 'Mettez en valeur vos témoignages clients',
      content:
        '⭐ TÉMOIGNAGE CLIENT ⭐\n\n💬 "Ce produit a complètement transformé ma façon de travailler. Je le recommande vivement !"\n\n👤 - [Nom du client], [Titre/Entreprise]\n\n🙏 Merci pour votre confiance !\n\n✨ Vous aussi, partagez votre expérience en commentaire\n\n#Témoignage #Satisfaction #Merci',
      category: 'Marketing',
      platform: ['LinkedIn', 'Facebook'],
      thumbnail: '',
      isPopular: true,
      isFavorite: false,
      uses: 920,
      rating: 4.7,
      tags: ['témoignage', 'client', 'satisfaction'],
    },
  ])

  const [selectedCategory, setSelectedCategory] = useState('Toutes')
  const [selectedPlatform, setSelectedPlatform] = useState('Toutes')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchTerm, setSearchTerm] = useState('')
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null
  )
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null)
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)

  const categories = [
    'Toutes',
    'Marketing',
    'Inspiration',
    'Éducation',
    'Événement',
    'Lifestyle',
  ]
  const platforms = [
    'Toutes',
    'Instagram',
    'LinkedIn',
    'Facebook',
    'Twitter',
    'TikTok',
  ]

  const filteredTemplates = templates.filter(template => {
    const matchesSearch =
      template.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.tags?.some(tag =>
        tag.toLowerCase().includes(searchTerm.toLowerCase())
      )
    const matchesCategory =
      selectedCategory === 'Toutes' || template.category === selectedCategory
    const matchesPlatform =
      selectedPlatform === 'Toutes' ||
      template.platform.includes(selectedPlatform)

    return matchesSearch && matchesCategory && matchesPlatform
  })

  const toggleFavorite = (templateId: string) => {
    setTemplates(
      templates.map(template =>
        template.id === templateId
          ? { ...template, isFavorite: !template.isFavorite }
          : template
      )
    )
  }

  const handleUseTemplate = (template: Template) => {
    setSelectedTemplate(template)
    setIsPostModalOpen(true)
  }

  const handlePreviewTemplate = (template: Template) => {
    setPreviewTemplate(template)
    setIsPreviewModalOpen(true)
  }

  const handleDeleteTemplate = (templateId: string) => {
    setTemplates(templates.filter(template => template.id !== templateId))
    setActiveDropdown(null)
  }

  const handleDuplicateTemplate = (template: Template) => {
    const duplicatedTemplate: Template = {
      ...template,
      id: Date.now().toString(),
      title: `${template.title} - Copie`,
      uses: 0,
      isFavorite: false,
    }
    setTemplates([...templates, duplicatedTemplate])
    setActiveDropdown(null)
  }

  const toggleDropdown = (templateId: string) => {
    setActiveDropdown(activeDropdown === templateId ? null : templateId)
  }

  // Fermer le dropdown quand on clique à l'extérieur
  useEffect(() => {
    const handleClickOutside = () => {
      setActiveDropdown(null)
    }

    if (activeDropdown) {
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [activeDropdown])

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'Instagram':
        return 'bg-pink-100 text-pink-700'
      case 'LinkedIn':
        return 'bg-blue-100 text-blue-700'
      case 'Twitter':
        return 'bg-cyan-100 text-cyan-700'
      case 'Facebook':
        return 'bg-indigo-100 text-indigo-700'
      case 'TikTok':
        return 'bg-purple-100 text-purple-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className='space-y-6 p-6'>
      {/* En-tête */}
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 flex items-center gap-3'>
            <Layout className='w-8 h-8 text-blue-600' />
            Templates
          </h1>
          <p className='text-gray-600 mt-2'>
            Créez du contenu professionnel en quelques clics avec nos templates
          </p>
        </div>
        <div className='mt-4 sm:mt-0 flex gap-3'>
          <div className='flex bg-gray-100 rounded-lg p-1'>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title='Vue grille'
            >
              <Grid className='w-4 h-4' />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title='Vue liste'
            >
              <List className='w-4 h-4' />
            </button>
          </div>
          <Button className='gap-2'>
            <Plus className='w-4 h-4' />
            Créer template
          </Button>
        </div>
      </div>

      {/* Statistiques */}
      <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
        <Card>
          <CardContent className='pt-4'>
            <div className='text-center'>
              <div className='text-2xl font-bold text-blue-600'>
                {templates.length}
              </div>
              <div className='text-sm text-gray-600'>Templates disponibles</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='pt-4'>
            <div className='text-center'>
              <div className='text-2xl font-bold text-green-600'>
                {templates.filter(t => t.isFavorite).length}
              </div>
              <div className='text-sm text-gray-600'>Mes favoris</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='pt-4'>
            <div className='text-center'>
              <div className='text-2xl font-bold text-purple-600'>
                {templates.filter(t => t.isPopular).length}
              </div>
              <div className='text-sm text-gray-600'>Populaires</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='pt-4'>
            <div className='text-center'>
              <div className='text-2xl font-bold text-orange-600'>
                {templates.reduce((sum, t) => sum + t.uses, 0)}
              </div>
              <div className='text-sm text-gray-600'>Utilisations totales</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className='pt-6'>
          <div className='flex flex-wrap gap-4 mb-6'>
            <div className='flex items-center gap-2 flex-1 min-w-[200px]'>
              <Search className='w-4 h-4 text-gray-400' />
              <input
                type='text'
                placeholder='Rechercher un template...'
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className='flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
            </div>

            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className='px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
              title='Filtrer par catégorie'
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={selectedPlatform}
              onChange={e => setSelectedPlatform(e.target.value)}
              className='px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
              title='Filtrer par plateforme'
            >
              {platforms.map(platform => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>
          </div>

          <div className='flex items-center justify-between'>
            <p className='text-sm text-gray-600'>
              {filteredTemplates.length} template(s) trouvé(s)
            </p>
            <div className='flex gap-2'>
              <Button variant='outline' size='sm'>
                <Filter className='w-4 h-4 mr-2' />
                Plus de filtres
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste/Grille des templates */}
      {viewMode === 'grid' ? (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {filteredTemplates.map(template => (
            <Card
              key={template.id}
              className='group hover:shadow-lg transition-all duration-300'
            >
              <CardHeader>
                <div className='flex items-start justify-between'>
                  <div className='flex-1'>
                    <div className='flex items-center gap-2 mb-2'>
                      <CardTitle className='text-lg line-clamp-1'>
                        {template.title}
                      </CardTitle>
                      {template.isPopular && (
                        <Badge variant='destructive' className='text-xs'>
                          <Star className='w-3 h-3 mr-1' />
                          Populaire
                        </Badge>
                      )}
                    </div>
                    <CardDescription className='line-clamp-2'>
                      {template.description}
                    </CardDescription>
                  </div>
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={() => toggleFavorite(template.id)}
                    className='ml-2'
                    title={
                      template.isFavorite
                        ? 'Retirer des favoris'
                        : 'Ajouter aux favoris'
                    }
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        template.isFavorite ? 'fill-red-500 text-red-500' : ''
                      }`}
                    />
                  </Button>
                </div>
              </CardHeader>

              <CardContent>
                {/* Preview placeholder */}
                <div className='w-full h-40 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg mb-4 flex items-center justify-center'>
                  <Layout className='w-12 h-12 text-gray-400' />
                </div>

                <div className='flex items-center justify-between mb-4'>
                  <div className='flex items-center gap-2 flex-wrap'>
                    {template.platform.map((platform, index) => (
                      <Badge
                        key={index}
                        variant='outline'
                        className={getPlatformColor(platform)}
                      >
                        {platform}
                      </Badge>
                    ))}
                    <Badge variant='secondary' className='text-xs'>
                      {template.category}
                    </Badge>
                  </div>
                  <div className='flex items-center gap-1 text-xs text-gray-500'>
                    <Star className='w-3 h-3 fill-yellow-400 text-yellow-400' />
                    <span>{template.rating}</span>
                  </div>
                </div>

                <div className='flex items-center justify-between text-sm text-gray-600 mb-4'>
                  <span className='flex items-center gap-1'>
                    <Eye className='w-3 h-3' />
                    {template.uses} utilisations
                  </span>
                </div>

                <div className='flex gap-2'>
                  <Button
                    className='flex-1'
                    size='sm'
                    onClick={() => handleUseTemplate(template)}
                  >
                    <Copy className='w-4 h-4 mr-2' />
                    Utiliser
                  </Button>
                  <Button
                    variant='outline'
                    size='sm'
                    title='Aperçu'
                    onClick={() => handlePreviewTemplate(template)}
                  >
                    <Eye className='w-4 h-4' />
                  </Button>
                  <div className='relative'>
                    <Button
                      variant='outline'
                      size='sm'
                      title="Plus d'options"
                      onClick={() => toggleDropdown(template.id)}
                    >
                      <MoreVertical className='w-4 h-4' />
                    </Button>
                    {activeDropdown === template.id && (
                      <div className='absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10'>
                        <div className='py-1'>
                          <button
                            onClick={() => handleDuplicateTemplate(template)}
                            className='flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100'
                          >
                            <CopyIcon className='w-4 h-4 mr-2' />
                            Dupliquer
                          </button>
                          <button
                            onClick={() => handleDeleteTemplate(template.id)}
                            className='flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50'
                          >
                            <Trash2 className='w-4 h-4 mr-2' />
                            Supprimer
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className='pt-6'>
            <div className='space-y-4'>
              {filteredTemplates.map(template => (
                <div
                  key={template.id}
                  className='flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors'
                >
                  <div className='w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center flex-shrink-0'>
                    <Layout className='w-6 h-6 text-gray-400' />
                  </div>

                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center gap-2 mb-1'>
                      <h3 className='font-medium text-gray-900 line-clamp-1'>
                        {template.title}
                      </h3>
                      {template.isPopular && (
                        <Badge variant='destructive' className='text-xs'>
                          Populaire
                        </Badge>
                      )}
                    </div>
                    <p className='text-sm text-gray-600 line-clamp-1 mb-2'>
                      {template.description}
                    </p>
                    <div className='flex items-center gap-2 flex-wrap'>
                      {template.platform.map((platform, index) => (
                        <Badge
                          key={index}
                          variant='outline'
                          className={`${getPlatformColor(platform)} text-xs`}
                        >
                          {platform}
                        </Badge>
                      ))}
                      <Badge variant='secondary' className='text-xs'>
                        {template.category}
                      </Badge>
                      <span className='text-xs text-gray-500'>
                        {template.uses} utilisations
                      </span>
                      <div className='flex items-center gap-1 text-xs text-gray-500'>
                        <Star className='w-3 h-3 fill-yellow-400 text-yellow-400' />
                        <span>{template.rating}</span>
                      </div>
                    </div>
                  </div>

                  <div className='flex items-center gap-2'>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => toggleFavorite(template.id)}
                      title={
                        template.isFavorite
                          ? 'Retirer des favoris'
                          : 'Ajouter aux favoris'
                      }
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          template.isFavorite ? 'fill-red-500 text-red-500' : ''
                        }`}
                      />
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      title='Aperçu'
                      onClick={() => handlePreviewTemplate(template)}
                    >
                      <Eye className='w-4 h-4' />
                    </Button>
                    <Button
                      size='sm'
                      onClick={() => handleUseTemplate(template)}
                    >
                      <Copy className='w-4 h-4 mr-2' />
                      Utiliser
                    </Button>
                    <div className='relative'>
                      <Button
                        variant='outline'
                        size='sm'
                        title="Plus d'options"
                        onClick={() => toggleDropdown(template.id)}
                      >
                        <MoreVertical className='w-4 h-4' />
                      </Button>
                      {activeDropdown === template.id && (
                        <div className='absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10'>
                          <div className='py-1'>
                            <button
                              onClick={() => handleDuplicateTemplate(template)}
                              className='flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100'
                            >
                              <CopyIcon className='w-4 h-4 mr-2' />
                              Dupliquer
                            </button>
                            <button
                              onClick={() => handleDeleteTemplate(template.id)}
                              className='flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50'
                            >
                              <Trash2 className='w-4 h-4 mr-2' />
                              Supprimer
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Templates suggérés */}
      <Card className='bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Star className='w-5 h-5 text-blue-600' />
            Templates recommandés pour vous
          </CardTitle>
          <CardDescription>
            Basé sur vos préférences et votre secteur d'activité
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            {[
              {
                title: "Post d'annonce produit",
                category: 'Marketing',
                platform: 'Instagram',
              },
              {
                title: 'Story FAQ interactive',
                category: 'Engagement',
                platform: 'Instagram',
              },
              {
                title: 'Post expert LinkedIn',
                category: 'Professionnel',
                platform: 'LinkedIn',
              },
            ].map((suggestion, index) => (
              <div
                key={index}
                className='bg-white p-4 rounded-lg border border-blue-200'
              >
                <h4 className='font-medium text-gray-900 mb-2'>
                  {suggestion.title}
                </h4>
                <div className='flex items-center gap-2 mb-3'>
                  <Badge
                    variant='outline'
                    className={getPlatformColor(suggestion.platform)}
                  >
                    {suggestion.platform}
                  </Badge>
                  <Badge variant='secondary' className='text-xs'>
                    {suggestion.category}
                  </Badge>
                </div>
                <Button size='sm' className='w-full'>
                  <Download className='w-4 h-4 mr-2' />
                  Essayer
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* PostModal pour créer une publication avec le template */}
      <PostModal
        isOpen={isPostModalOpen}
        onClose={() => {
          setIsPostModalOpen(false)
          setSelectedTemplate(null)
        }}
        onSave={() => {
          // Gérer la sauvegarde de la publication
          setIsPostModalOpen(false)
          setSelectedTemplate(null)
        }}
        post={
          selectedTemplate
            ? {
                id: '',
                title: selectedTemplate.title,
                content: selectedTemplate.content,
                scheduledAt: '',
                status: 'draft',
                platform: selectedTemplate.platform,
                tags: selectedTemplate.tags,
              }
            : null
        }
      />

      {/* Modal d'aperçu */}
      {isPreviewModalOpen && previewTemplate && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto'>
            <div className='flex items-center justify-between mb-4'>
              <h2 className='text-xl font-semibold'>Aperçu du template</h2>
              <Button
                variant='ghost'
                size='sm'
                onClick={() => setIsPreviewModalOpen(false)}
              >
                <X className='w-4 h-4' />
              </Button>
            </div>

            <div className='space-y-4'>
              <div>
                <h3 className='font-medium text-lg'>{previewTemplate.title}</h3>
                <p className='text-gray-600'>{previewTemplate.description}</p>
              </div>

              <div className='flex items-center gap-2 flex-wrap'>
                <span className='text-sm font-medium'>Plateformes:</span>
                {previewTemplate.platform.map((platform, index) => (
                  <Badge
                    key={index}
                    variant='outline'
                    className={getPlatformColor(platform)}
                  >
                    {platform}
                  </Badge>
                ))}
              </div>

              <div className='flex items-center gap-2 flex-wrap'>
                <span className='text-sm font-medium'>Tags:</span>
                {previewTemplate.tags.map((tag, index) => (
                  <Badge key={index} variant='secondary' className='text-xs'>
                    #{tag}
                  </Badge>
                ))}
              </div>

              <div>
                <h4 className='font-medium mb-2'>Contenu du template:</h4>
                <div className='bg-gray-50 p-4 rounded-lg border'>
                  <pre className='whitespace-pre-wrap text-sm font-mono'>
                    {previewTemplate.content}
                  </pre>
                </div>
              </div>

              <div className='flex justify-end gap-2 pt-4'>
                <Button
                  variant='outline'
                  onClick={() => setIsPreviewModalOpen(false)}
                >
                  Fermer
                </Button>
                <Button
                  onClick={() => {
                    setIsPreviewModalOpen(false)
                    handleUseTemplate(previewTemplate)
                  }}
                >
                  <Copy className='w-4 h-4 mr-2' />
                  Utiliser ce template
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
