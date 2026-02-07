'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Lightbulb,
  Plus,
  Filter,
  ChevronDown,
  Sparkles,
  Search,
  BookOpen,
  Target,
  Zap,
  Heart,
  MessageSquare,
  Bookmark,
  RefreshCw,
} from 'lucide-react'

interface IdeaSuggestion {
  id: string
  title: string
  content: string
  category: string
  type: string
  platform: string
  difficulty: 'Facile' | 'Moyen' | 'Avancé'
  engagement: number
}

export default function IdeaGeneratorPage() {
  const [selectedSector, setSelectedSector] = useState("Secteur d'activité")
  const [selectedContentType, setSelectedContentType] =
    useState('Type de contenu')
  const [isGenerating, setIsGenerating] = useState(false)
  const [suggestions, setSuggestions] = useState<IdeaSuggestion[]>([
    {
      id: '1',
      title: 'Faites découvrir les coulisses de votre entreprise',
      content:
        'Montrez le côté humain de votre entreprise en partageant des moments authentiques de votre équipe au travail. Cela crée de la proximité avec votre audience.',
      category: 'Behind the scenes',
      type: 'Story Instagram',
      platform: 'Instagram',
      difficulty: 'Facile',
      engagement: 85,
    },
    {
      id: '2',
      title: 'Posez une question engageante à votre audience',
      content:
        "Engagez votre communauté en posant une question pertinente qui les encourage à partager leur expérience. Utilisez des sondages pour augmenter l'interaction.",
      category: 'Engagement',
      type: 'Question interactive',
      platform: 'LinkedIn',
      difficulty: 'Facile',
      engagement: 92,
    },
    {
      id: '3',
      title: "Partagez une astuce d'expert de votre métier",
      content:
        "Partagez votre expertise en donnant un conseil pratique que votre audience pourra appliquer immédiatement. Ajoutez une infographie pour plus d'impact.",
      category: 'Expertise',
      type: 'Conseil pratique',
      platform: 'Twitter',
      difficulty: 'Moyen',
      engagement: 78,
    },
    {
      id: '4',
      title: 'Créez un tutoriel étape par étape',
      content:
        'Décomposez un processus complexe en étapes simples. Utilisez le format carrousel pour expliquer chaque étape avec des visuels clairs.',
      category: 'Éducation',
      type: 'Tutoriel',
      platform: 'Instagram',
      difficulty: 'Avancé',
      engagement: 95,
    },
    {
      id: '5',
      title: 'Témoignage client avec impact émotionnel',
      content:
        'Mettez en avant une success story de client en utilisant des citations marquantes et des résultats concrets. Ajoutez des visuels avant/après.',
      category: 'Social proof',
      type: 'Témoignage',
      platform: 'LinkedIn',
      difficulty: 'Moyen',
      engagement: 87,
    },
    {
      id: '6',
      title: 'Tendances de votre secteur en 2025',
      content:
        "Analysez les tendances émergentes de votre industrie et donnez votre point de vue d'expert. Créez une série de posts pour approfondir chaque tendance.",
      category: 'Analyse',
      type: 'Article de fond',
      platform: 'LinkedIn',
      difficulty: 'Avancé',
      engagement: 89,
    },
  ])

  const categories = [
    'Toutes',
    'Behind the scenes',
    'Engagement',
    'Expertise',
    'Éducation',
    'Social proof',
    'Analyse',
  ]
  const platforms = [
    'Toutes',
    'Instagram',
    'LinkedIn',
    'Twitter',
    'TikTok',
    'Facebook',
  ]
  const difficulties = ['Toutes', 'Facile', 'Moyen', 'Avancé']

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Facile':
        return 'bg-green-100 text-green-700 border-green-200'
      case 'Moyen':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'Avancé':
        return 'bg-red-100 text-red-700 border-red-200'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'Instagram':
        return 'bg-pink-100 text-pink-700'
      case 'LinkedIn':
        return 'bg-blue-100 text-blue-700'
      case 'Twitter':
        return 'bg-cyan-100 text-cyan-700'
      case 'TikTok':
        return 'bg-purple-100 text-purple-700'
      case 'Facebook':
        return 'bg-indigo-100 text-indigo-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className='space-y-8 p-6'>
      {/* En-tête */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight text-gray-900 flex items-center gap-3'>
            <Lightbulb className='w-8 h-8 text-yellow-600' />
            Générateur d'idées
          </h1>
          <p className='text-gray-600 mt-2'>
            Découvrez des idées créatives et personnalisées pour votre contenu
          </p>
        </div>
        <div className='flex gap-3'>
          <Button variant='outline' className='gap-2'>
            <RefreshCw className='w-4 h-4' />
            Actualiser
          </Button>
          <Button className='gap-2'>
            <Sparkles className='w-4 h-4' />
            Générer nouvelles idées
          </Button>
        </div>
      </div>

      {/* Stats des idées */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-6'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Idées générées
            </CardTitle>
            <Lightbulb className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>156</div>
            <p className='text-xs text-muted-foreground'>+23 cette semaine</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Idées sauvegardées
            </CardTitle>
            <Bookmark className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>42</div>
            <p className='text-xs text-muted-foreground'>Dans vos favoris</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Taux d'engagement moyen
            </CardTitle>
            <Heart className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>87%</div>
            <p className='text-xs text-muted-foreground'>Basé sur vos posts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Plateformes couvertes
            </CardTitle>
            <Target className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>5</div>
            <p className='text-xs text-muted-foreground'>Réseaux sociaux</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className='pt-6'>
          <div className='flex flex-wrap gap-4 mb-6'>
            <div className='flex items-center gap-2'>
              <Search className='w-4 h-4 text-gray-400' />
              <input
                type='text'
                placeholder='Rechercher des idées...'
                className='px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
            </div>

            <select className='px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'>
              <option>Toutes les catégories</option>
              {categories.slice(1).map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select className='px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'>
              <option>Toutes les plateformes</option>
              {platforms.slice(1).map(platform => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>

            <select className='px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'>
              <option>Toutes les difficultés</option>
              {difficulties.slice(1).map(difficulty => (
                <option key={difficulty} value={difficulty}>
                  {difficulty}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Liste des idées */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {suggestions.map(suggestion => (
          <Card
            key={suggestion.id}
            className='group hover:shadow-lg transition-all duration-300'
          >
            <CardHeader>
              <div className='flex items-start justify-between'>
                <div className='flex-1'>
                  <CardTitle className='text-lg line-clamp-2 group-hover:text-blue-600 transition-colors'>
                    {suggestion.title}
                  </CardTitle>
                  <div className='flex items-center gap-2 mt-2'>
                    <Badge
                      variant='outline'
                      className={getPlatformColor(suggestion.platform)}
                    >
                      {suggestion.platform}
                    </Badge>
                    <Badge
                      variant='outline'
                      className={getDifficultyColor(suggestion.difficulty)}
                    >
                      {suggestion.difficulty}
                    </Badge>
                  </div>
                </div>
                <Button variant='ghost' size='sm'>
                  <Bookmark className='w-4 h-4' />
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              <p className='text-gray-600 mb-4 line-clamp-3'>
                {suggestion.content}
              </p>

              <div className='flex items-center justify-between mb-4'>
                <div className='flex items-center gap-2'>
                  <Badge variant='secondary' className='text-xs'>
                    {suggestion.category}
                  </Badge>
                  <Badge variant='secondary' className='text-xs'>
                    {suggestion.type}
                  </Badge>
                </div>
                <div className='flex items-center gap-2 text-sm text-gray-500'>
                  <Heart className='w-4 h-4 text-red-500' />
                  <span>{suggestion.engagement}% engagement</span>
                </div>
              </div>

              <div className='flex gap-2'>
                <Button className='flex-1 gap-2' size='sm'>
                  <Plus className='w-4 h-4' />
                  Créer un post
                </Button>
                <Button variant='outline' size='sm' className='gap-2'>
                  <BookOpen className='w-4 h-4' />
                  Détails
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Section de génération d'idées personnalisées */}
      <Card className='bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Zap className='w-5 h-5 text-blue-600' />
            Générateur d'idées personnalisées
          </CardTitle>
          <CardDescription>
            Obtenez des idées sur mesure pour votre secteur et vos objectifs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-6'>
            <div>
              <label className='block text-sm font-medium mb-2'>
                Secteur d'activité
              </label>
              <select className='w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'>
                <option>Marketing digital</option>
                <option>E-commerce</option>
                <option>Consulting</option>
                <option>Technologie</option>
                <option>Santé & Bien-être</option>
                <option>Éducation</option>
                <option>Autre</option>
              </select>
            </div>

            <div>
              <label className='block text-sm font-medium mb-2'>
                Objectif principal
              </label>
              <select className='w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'>
                <option>Augmenter l'engagement</option>
                <option>Générer des leads</option>
                <option>Notoriété de marque</option>
                <option>Vente de produits</option>
                <option>Éducation audience</option>
              </select>
            </div>

            <div>
              <label className='block text-sm font-medium mb-2'>
                Plateforme cible
              </label>
              <select className='w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'>
                <option>Toutes</option>
                <option>Instagram</option>
                <option>LinkedIn</option>
                <option>Twitter</option>
                <option>TikTok</option>
                <option>Facebook</option>
              </select>
            </div>
          </div>

          <Button
            className='w-full gap-2'
            size='lg'
            disabled={isGenerating}
            onClick={() => {
              setIsGenerating(true)
              setTimeout(() => setIsGenerating(false), 2000)
            }}
          >
            {isGenerating ? (
              <>
                <RefreshCw className='w-4 h-4 animate-spin' />
                Génération en cours...
              </>
            ) : (
              <>
                <Sparkles className='w-4 h-4' />
                Générer 10 nouvelles idées
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
