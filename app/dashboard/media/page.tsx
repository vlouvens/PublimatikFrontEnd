'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Camera,
  Upload,
  Folder,
  Search,
  Filter,
  Grid,
  List,
  Download,
  Trash2,
  Edit,
  Eye,
  Image,
  Video,
  FileText,
} from 'lucide-react'

export default function MediaPage() {
  const mediaFiles = [
    {
      id: 1,
      name: 'hero-banner-2025.jpg',
      type: 'image',
      size: '2.4 MB',
      date: '2025-01-19',
      tags: ['marketing', 'banner', 'hero'],
    },
    {
      id: 2,
      name: 'product-demo.mp4',
      type: 'video',
      size: '15.6 MB',
      date: '2025-01-18',
      tags: ['product', 'demo', 'video'],
    },
    {
      id: 3,
      name: 'social-template.png',
      type: 'image',
      size: '890 KB',
      date: '2025-01-17',
      tags: ['template', 'social', 'design'],
    },
    {
      id: 4,
      name: 'brand-guidelines.pdf',
      type: 'document',
      size: '3.2 MB',
      date: '2025-01-16',
      tags: ['brand', 'guidelines', 'document'],
    },
    {
      id: 5,
      name: 'team-photo.jpg',
      type: 'image',
      size: '1.8 MB',
      date: '2025-01-15',
      tags: ['team', 'photo', 'corporate'],
    },
    {
      id: 6,
      name: 'tutorial-video.mp4',
      type: 'video',
      size: '28.4 MB',
      date: '2025-01-14',
      tags: ['tutorial', 'education', 'how-to'],
    },
  ]

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <Image className='w-5 h-5' />
      case 'video':
        return <Video className='w-5 h-5' />
      case 'document':
        return <FileText className='w-5 h-5' />
      default:
        return <FileText className='w-5 h-5' />
    }
  }

  const getFileTypeColor = (type: string) => {
    switch (type) {
      case 'image':
        return 'bg-green-100 text-green-700'
      case 'video':
        return 'bg-blue-100 text-blue-700'
      case 'document':
        return 'bg-purple-100 text-purple-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className='space-y-8'>
      {/* En-tête */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight text-gray-900'>
            Médiathèque
          </h1>
          <p className='text-gray-600 mt-2'>
            Organisez et gérez tous vos fichiers multimédias
          </p>
        </div>
        <div className='flex gap-3'>
          <Button variant='outline' className='gap-2'>
            <Folder className='w-4 h-4' />
            Nouveau dossier
          </Button>
          <Button className='gap-2'>
            <Upload className='w-4 h-4' />
            Télécharger des fichiers
          </Button>
        </div>
      </div>

      {/* Stats de la médiathèque */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-6'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Total fichiers
            </CardTitle>
            <Camera className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>247</div>
            <p className='text-xs text-muted-foreground'>+12 cette semaine</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Images</CardTitle>
            <Image className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>189</div>
            <p className='text-xs text-muted-foreground'>76% du total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Vidéos</CardTitle>
            <Video className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>34</div>
            <p className='text-xs text-muted-foreground'>14% du total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Stockage utilisé
            </CardTitle>
            <Folder className='h-4 w-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>2.8 GB</div>
            <p className='text-xs text-muted-foreground'>28% de l'espace</p>
          </CardContent>
        </Card>
      </div>

      {/* Barre d'outils */}
      <Card>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <CardTitle>Mes fichiers</CardTitle>
            <div className='flex items-center gap-2'>
              <div className='relative'>
                <Search className='absolute left-3 top-3 h-4 w-4 text-gray-400' />
                <input
                  className='pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm'
                  placeholder='Rechercher des fichiers...'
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
          <div className='space-y-3'>
            {mediaFiles.map(file => (
              <div
                key={file.id}
                className='flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50'
              >
                <div className='flex items-center gap-4'>
                  <div
                    className={`p-2 rounded-lg ${getFileTypeColor(file.type)}`}
                  >
                    {getFileIcon(file.type)}
                  </div>
                  <div className='flex-1'>
                    <h3 className='font-medium'>{file.name}</h3>
                    <div className='flex items-center gap-4 mt-1 text-sm text-gray-500'>
                      <span>{file.size}</span>
                      <span>{new Date(file.date).toLocaleDateString()}</span>
                      <div className='flex gap-1'>
                        {file.tags.map(tag => (
                          <Badge
                            key={tag}
                            variant='outline'
                            className='text-xs'
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className='flex items-center gap-2'>
                  <Button variant='outline' size='sm'>
                    <Eye className='w-4 h-4' />
                  </Button>
                  <Button variant='outline' size='sm'>
                    <Download className='w-4 h-4' />
                  </Button>
                  <Button variant='outline' size='sm'>
                    <Edit className='w-4 h-4' />
                  </Button>
                  <Button variant='outline' size='sm'>
                    <Trash2 className='w-4 h-4' />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
