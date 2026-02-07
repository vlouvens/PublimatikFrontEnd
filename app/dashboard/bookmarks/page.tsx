'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Bookmark,
  Plus,
  Search,
  Filter,
  Grid,
  List,
  Star,
  ExternalLink,
  Folder,
  Tag,
  Calendar,
  Share2,
  Trash2,
  Edit,
} from 'lucide-react'

export default function BookmarksPage() {
  const bookmarks = [
    {
      id: 1,
      title: 'Guide de marketing sur Instagram 2025',
      url: 'https://blog.instagram.com/marketing-guide',
      description:
        'Les meilleures pratiques pour réussir sur Instagram cette année',
      tags: ['marketing', 'instagram', 'social-media'],
      category: 'Ressources',
      dateAdded: '2025-01-19',
      isFavorite: true,
    },
    {
      id: 2,
      title: 'Tendances design UI/UX 2025',
      url: 'https://uxdesign.cc/trends-2025',
      description:
        'Découvrez les tendances design qui vont marquer cette année',
      tags: ['design', 'ui', 'ux', 'tendances'],
      category: 'Design',
      dateAdded: '2025-01-18',
      isFavorite: false,
    },
    {
      id: 3,
      title: 'ChatGPT pour les créateurs de contenu',
      url: 'https://openai.com/blog/content-creators',
      description:
        "Comment utiliser l'IA pour optimiser votre création de contenu",
      tags: ['ai', 'content', 'chatgpt'],
      category: 'IA & Outils',
      dateAdded: '2025-01-17',
      isFavorite: true,
    },
    {
      id: 4,
      title: 'Stratégies de contenu LinkedIn',
      url: 'https://business.linkedin.com/content-strategy',
      description: 'Maximisez votre impact sur le réseau professionnel',
      tags: ['linkedin', 'b2b', 'professionnel'],
      category: 'Réseaux sociaux',
      dateAdded: '2025-01-16',
      isFavorite: false,
    },
    {
      id: 5,
      title: 'Analytics et métriques essentielles',
      url: 'https://analytics.google.com/analytics/academy',
      description: 'Les KPIs indispensables pour mesurer vos performances',
      tags: ['analytics', 'kpi', 'performance'],
      category: 'Analytics',
      dateAdded: '2025-01-15',
      isFavorite: true,
    },
    {
      id: 6,
      title: 'Outils de planification gratuits',
      url: 'https://buffer.com/free-tools',
      description:
        "Une collection d'outils gratuits pour planifier vos publications",
      tags: ['planification', 'outils', 'gratuit'],
      category: 'Outils',
      dateAdded: '2025-01-14',
      isFavorite: false,
    },
  ]

  const categories = [
    'Tous',
    'Ressources',
    'Design',
    'IA & Outils',
    'Réseaux sociaux',
    'Analytics',
    'Outils',
  ]

  return (
    <div className='space-y-8'>
      {/* En-tête */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight text-gray-900'>
            Mes favoris
          </h1>
          <p className='text-gray-600 mt-2'>
            Organisez et retrouvez facilement vos ressources préférées
          </p>
        </div>
        <div className='flex gap-3'>
          <Button variant='outline' className='gap-2'>
            <Folder className='w-4 h-4' />
            Nouvelle catégorie
          </Button>
          <Button className='gap-2'>
            <Plus className='w-4 h-4' />
            Ajouter un favori
          </Button>
        </div>
      </div>

      {/* Stats des favoris */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-6'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total favoris</CardTitle>
            <Bookmark className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>124</div>
            <p className='text-xs text-muted-foreground'>+8 cette semaine</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Favoris étoilés
            </CardTitle>
            <Star className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>23</div>
            <p className='text-xs text-muted-foreground'>19% du total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Catégories</CardTitle>
            <Folder className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>12</div>
            <p className='text-xs text-muted-foreground'>Bien organisé</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Ajoutés ce mois
            </CardTitle>
            <Calendar className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>31</div>
            <p className='text-xs text-muted-foreground'>
              +12% vs mois dernier
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filtres de catégories */}
      <div className='flex flex-wrap gap-2'>
        {categories.map(category => (
          <Button
            key={category}
            variant={category === 'Tous' ? 'default' : 'outline'}
            size='sm'
            className='rounded-full'
          >
            {category}
          </Button>
        ))}
      </div>

      {/* Liste des favoris */}
      <Card>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <CardTitle>Mes favoris</CardTitle>
            <div className='flex items-center gap-2'>
              <div className='relative'>
                <Search className='absolute left-3 top-3 h-4 w-4 text-gray-400' />
                <input
                  className='pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm'
                  placeholder='Rechercher dans les favoris...'
                />
              </div>
              <Button variant='outline' size='sm'>
                <Filter className='w-4 h-4' />
              </Button>
              <Button variant='outline' size='sm'>
                <Grid className='w-4 h-4' />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {bookmarks.map(bookmark => (
              <Card
                key={bookmark.id}
                className='hover:shadow-md transition-shadow'
              >
                <CardHeader className='pb-3'>
                  <div className='flex items-start justify-between'>
                    <div className='flex items-center gap-2'>
                      <Badge variant='secondary' className='text-xs'>
                        {bookmark.category}
                      </Badge>
                      {bookmark.isFavorite && (
                        <Star className='w-4 h-4 text-yellow-500 fill-current' />
                      )}
                    </div>
                    <div className='flex gap-1'>
                      <Button variant='ghost' size='sm'>
                        <Share2 className='w-4 h-4' />
                      </Button>
                      <Button variant='ghost' size='sm'>
                        <Edit className='w-4 h-4' />
                      </Button>
                      <Button variant='ghost' size='sm'>
                        <Trash2 className='w-4 h-4' />
                      </Button>
                    </div>
                  </div>
                  <CardTitle className='text-lg line-clamp-2'>
                    {bookmark.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className='pt-0'>
                  <p className='text-sm text-gray-600 line-clamp-2 mb-4'>
                    {bookmark.description}
                  </p>

                  <div className='flex flex-wrap gap-1 mb-4'>
                    {bookmark.tags.map(tag => (
                      <Badge key={tag} variant='outline' className='text-xs'>
                        <Tag className='w-3 h-3 mr-1' />
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className='flex items-center justify-between text-xs text-gray-500 mb-3'>
                    <span>
                      Ajouté le{' '}
                      {new Date(bookmark.dateAdded).toLocaleDateString()}
                    </span>
                  </div>

                  <Button className='w-full gap-2' size='sm'>
                    <ExternalLink className='w-4 h-4' />
                    Visiter le lien
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
