'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useAuth } from '@/contexts/AuthContext'
import { Upload, Image, Video, File, Trash2 } from 'lucide-react'

interface MediaFile {
  id: string
  name: string
  type: 'image' | 'video' | 'document'
  size: number
  url: string
  uploadDate: string
}

export default function AdminMediaPage() {
  const router = useRouter()
  const { state } = useAuth()
  const { user, isLoading } = state
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([])

  useEffect(() => {
    // Vérifier si l'utilisateur est admin
    if (!isLoading && (!user || user.role !== 'admin')) {
      router.push('/dashboard')
      return
    }

    // Simuler le chargement des fichiers médias
    if (user && user.role === 'admin') {
      setMediaFiles([
        {
          id: '1',
          name: 'logo-publimatik.png',
          type: 'image',
          size: 245760,
          url: '/images/logo.png',
          uploadDate: '2024-01-15',
        },
        {
          id: '2',
          name: 'demo-video.mp4',
          type: 'video',
          size: 15728640,
          url: '/videos/demo.mp4',
          uploadDate: '2024-01-14',
        },
        {
          id: '3',
          name: 'guide-utilisateur.pdf',
          type: 'document',
          size: 1048576,
          url: '/documents/guide.pdf',
          uploadDate: '2024-01-13',
        },
      ])
    }
  }, [user, isLoading, router])

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <Image className='h-5 w-5' />
      case 'video':
        return <Video className='h-5 w-5' />
      case 'document':
        return <File className='h-5 w-5' />
      default:
        return <File className='h-5 w-5' />
    }
  }

  if (isLoading) {
    return (
      <div className='flex justify-center items-center min-h-screen'>
        <div className='text-lg'>Chargement...</div>
      </div>
    )
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className='flex justify-center items-center min-h-screen'>
        <Alert className='max-w-md'>
          <AlertDescription>
            Accès refusé. Cette page est réservée aux administrateurs.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className='container mx-auto p-6'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold text-gray-900 mb-2'>
          Gestion des Médias
        </h1>
        <p className='text-gray-600'>
          Gérez et organisez les fichiers médias de l'application
        </p>
      </div>

      <Card className='mb-8'>
        <CardHeader>
          <CardTitle>Télécharger des fichiers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='border-2 border-dashed border-gray-300 rounded-lg p-8 text-center'>
            <Upload className='mx-auto h-12 w-12 text-gray-400 mb-4' />
            <p className='text-lg font-medium text-gray-900 mb-2'>
              Glissez-déposez vos fichiers ici
            </p>
            <p className='text-gray-500 mb-4'>
              ou cliquez pour sélectionner des fichiers
            </p>
            <Button>Sélectionner des fichiers</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fichiers médias ({mediaFiles.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
            {mediaFiles.map(file => (
              <Card key={file.id} className='border'>
                <CardContent className='p-4'>
                  <div className='flex items-center justify-between mb-3'>
                    <div className='flex items-center space-x-2'>
                      {getFileIcon(file.type)}
                      <span className='text-sm font-medium truncate'>
                        {file.name}
                      </span>
                    </div>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => console.log('Supprimer', file.id)}
                    >
                      <Trash2 className='h-4 w-4 text-red-500' />
                    </Button>
                  </div>

                  <div className='text-sm text-gray-500 space-y-1'>
                    <div>Taille: {formatFileSize(file.size)}</div>
                    <div>
                      Date:{' '}
                      {new Date(file.uploadDate).toLocaleDateString('fr-FR')}
                    </div>
                    <div className='capitalize'>Type: {file.type}</div>
                  </div>

                  <div className='mt-3 flex space-x-2'>
                    <Button size='sm' variant='outline'>
                      Télécharger
                    </Button>
                    <Button size='sm' variant='outline'>
                      Aperçu
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {mediaFiles.length === 0 && (
            <div className='text-center py-8'>
              <File className='mx-auto h-12 w-12 text-gray-400 mb-4' />
              <p className='text-gray-500'>Aucun fichier média trouvé</p>
              <p className='text-sm text-gray-400'>
                Téléchargez vos premiers fichiers pour commencer
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className='mt-6'>
        <Alert>
          <Upload className='h-4 w-4' />
          <AlertDescription>
            Système de médias en mode API. Les fichiers sont maintenant gérés
            par le service backend.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  )
}
