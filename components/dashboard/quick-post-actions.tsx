'use client'

import React, { useState } from 'react'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { CreatePostPopup } from './create-post-popup'
import { 
  Plus, 
  Calendar, 
  TrendingUp, 
  MessageSquare, 
  Image,
  Video,
  Link,
  Hash
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface QuickPostActionsProps {
  className?: string
  variant?: 'horizontal' | 'vertical' | 'grid'
  showLabels?: boolean
  onPostCreated?: (post: any) => void
}

export function QuickPostActions({
  className,
  variant = 'horizontal',
  showLabels = true,
  onPostCreated
}: QuickPostActionsProps) {
  const { t } = useGlobalLocale()
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)

  const quickActions = [
    {
      id: 'text',
      icon: MessageSquare,
      label: t('posts.quick.text', 'Post texte'),
      description: t('posts.quick.text_desc', 'Publication simple avec texte'),
      color: 'bg-blue-500 hover:bg-blue-600',
      template: { type: 'text' }
    },
    {
      id: 'image',
      icon: Image,
      label: t('posts.quick.image', 'Post image'),
      description: t('posts.quick.image_desc', 'Publication avec image'),
      color: 'bg-green-500 hover:bg-green-600',
      template: { type: 'image' }
    },
    {
      id: 'video',
      icon: Video,
      label: t('posts.quick.video', 'Post vidéo'),
      description: t('posts.quick.video_desc', 'Publication avec vidéo'),
      color: 'bg-purple-500 hover:bg-purple-600',
      template: { type: 'video' }
    },
    {
      id: 'link',
      icon: Link,
      label: t('posts.quick.link', 'Post lien'),
      description: t('posts.quick.link_desc', 'Partage de lien'),
      color: 'bg-orange-500 hover:bg-orange-600',
      template: { type: 'link' }
    },
    {
      id: 'trending',
      icon: TrendingUp,
      label: t('posts.quick.trending', 'Post tendance'),
      description: t('posts.quick.trending_desc', 'Contenu viral'),
      color: 'bg-pink-500 hover:bg-pink-600',
      template: { type: 'trending' }
    },
    {
      id: 'hashtag',
      icon: Hash,
      label: t('posts.quick.hashtag', 'Post hashtag'),
      description: t('posts.quick.hashtag_desc', 'Campagne hashtag'),
      color: 'bg-indigo-500 hover:bg-indigo-600',
      template: { type: 'hashtag' }
    }
  ]

  const handleQuickAction = (action: typeof quickActions[0]) => {
    setSelectedTemplate(action.template)
    setShowCreateDialog(true)
  }

  const handlePostCreated = (post: any) => {
    onPostCreated?.(post)
    setShowCreateDialog(false)
    setSelectedTemplate(null)
  }

  const renderHorizontal = () => (
    <div className="flex flex-wrap gap-3">
      {quickActions.map((action) => (
        <Button
          key={action.id}
          onClick={() => handleQuickAction(action)}
          variant="outline"
          className={cn(
            'flex items-center gap-2 transition-all duration-200 hover:scale-105',
            action.color.replace('bg-', 'hover:bg-').replace('hover:', '')
          )}
        >
          <action.icon className="h-4 w-4" />
          {showLabels && action.label}
        </Button>
      ))}
    </div>
  )

  const renderVertical = () => (
    <div className="flex flex-col gap-2">
      {quickActions.map((action) => (
        <Button
          key={action.id}
          onClick={() => handleQuickAction(action)}
          variant="outline"
          className={cn(
            'justify-start transition-all duration-200 hover:scale-105',
            action.color.replace('bg-', 'hover:bg-').replace('hover:', '')
          )}
        >
          <action.icon className="h-4 w-4 mr-2" />
          {showLabels && action.label}
        </Button>
      ))}
    </div>
  )

  const renderGrid = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {quickActions.map((action) => (
        <Card
          key={action.id}
          className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
          onClick={() => handleQuickAction(action)}
        >
          <CardContent className="p-4 text-center">
            <div className={cn(
              'w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center',
              action.color
            )}>
              <action.icon className="h-6 w-6 text-white" />
            </div>
            <h3 className="font-medium text-sm mb-1">{action.label}</h3>
            <p className="text-xs text-gray-500">{action.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )

  const renderContent = () => {
    switch (variant) {
      case 'vertical':
        return renderVertical()
      case 'grid':
        return renderGrid()
      default:
        return renderHorizontal()
    }
  }

  return (
    <div className={className}>
      {/* Bouton principal de création */}
      <div className="mb-4">
        <Button
          onClick={() => setShowCreateDialog(true)}
          size="lg"
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-5 w-5 mr-2" />
          {t('posts.create.new', 'Créer un nouveau post')}
        </Button>
      </div>

      {/* Actions rapides */}
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">
          {t('posts.quick.title', 'Actions rapides')}
        </h3>
        {renderContent()}
      </div>

      {/* Statistiques rapides */}
      <Card className="bg-gray-50">
        <CardContent className="p-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">12</div>
              <div className="text-xs text-gray-500">{t('posts.stats.drafts', 'Brouillons')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">8</div>
              <div className="text-xs text-gray-500">{t('posts.stats.scheduled', 'Programmés')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">24</div>
              <div className="text-xs text-gray-500">{t('posts.stats.published', 'Publiés')}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modal de création */}
      <CreatePostPopup
        isOpen={showCreateDialog}
        onClose={() => {
          setShowCreateDialog(false)
          setSelectedTemplate(null)
        }}
        onSuccess={handlePostCreated}
        initialData={selectedTemplate ? {
          content: getTemplateContent(selectedTemplate.type),
          tags: getTemplateTags(selectedTemplate.type)
        } : {}}
      />
    </div>
  )
}

// Fonctions utilitaires pour les templates
function getTemplateContent(type: string): string {
  const templates = {
    text: 'Rédigez votre message ici...',
    image: 'Partagez votre image avec ce message...',
    video: 'Ajoutez votre vidéo et décrivez-la...',
    link: 'Partagez ce lien intéressant...',
    trending: 'Sujet tendance du moment...',
    hashtag: 'Lancez votre campagne hashtag...'
  }
  return templates[type as keyof typeof templates] || ''
}

function getTemplateTags(type: string): string[] {
  const tagMap = {
    text: ['texte', 'message'],
    image: ['image', 'visuel'],
    video: ['vidéo', 'média'],
    link: ['lien', 'partage'],
    trending: ['tendance', 'viral'],
    hashtag: ['hashtag', 'campagne']
  }
  return tagMap[type as keyof typeof tagMap] || []
}
