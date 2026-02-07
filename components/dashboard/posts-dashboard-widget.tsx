'use client'

import React from 'react'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { usePostsApi } from '@/hooks/usePostsApi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CreatePostPopup } from './create-post-popup'
import { QuickPostActions } from './quick-post-actions'
import { 
  Plus, 
  TrendingUp, 
  Calendar, 
  CheckCircle, 
  AlertCircle,
  FileText,
  Clock
} from 'lucide-react'

interface PostsDashboardWidgetProps {
  className?: string
  showQuickActions?: boolean
  maxPosts?: number
}

export function PostsDashboardWidget({
  className,
  showQuickActions = true,
  maxPosts = 5
}: PostsDashboardWidgetProps) {
  const { t } = useGlobalLocale()
  const { 
    posts, 
    loading, 
    error, 
    stats,
    loadPosts 
  } = usePostsApi({ 
    autoLoad: true,
    initialPageSize: maxPosts
  })

  const recentPosts = posts.slice(0, maxPosts)
  const hasPosts = recentPosts.length > 0

  const getStatusIcon = (state: string) => {
    switch (state) {
      case 'Published':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'Scheduled':
        return <Clock className="h-4 w-4 text-blue-500" />
      case 'Draft':
        return <FileText className="h-4 w-4 text-gray-500" />
      case 'Failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return <FileText className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusColor = (state: string) => {
    switch (state) {
      case 'Published':
        return 'bg-green-100 text-green-800'
      case 'Scheduled':
        return 'bg-blue-100 text-blue-800'
      case 'Draft':
        return 'bg-gray-100 text-gray-800'
      case 'Failed':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            {t('posts.widget.title', 'Posts récents')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={className}>
      {/* Widget principal */}
      <Card className="mb-4">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            {t('posts.widget.title', 'Posts récents')}
          </CardTitle>
          <CreatePostPopup
            triggerElement={
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-1" />
                {t('posts.create.quick', 'Nouveau')}
              </Button>
            }
          />
        </CardHeader>
        <CardContent>
          {!hasPosts ? (
            <div className="text-center py-6">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-sm font-medium text-gray-900 mb-1">
                {t('posts.widget.no_posts', 'Aucun post')}
              </h3>
              <p className="text-sm text-gray-500 mb-3">
                {t('posts.widget.no_posts_desc', 'Commencez par créer votre premier post')}
              </p>
              <CreatePostPopup
                triggerElement={
                  <Button size="sm" variant="outline">
                    <Plus className="h-4 w-4 mr-1" />
                    {t('posts.create.first', 'Créer un post')}
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="space-y-3">
              {recentPosts.map((post) => (
                <div key={post.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                  {getStatusIcon(post.state)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {post.title || t('posts.no_title', 'Sans titre')}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {post.content.substring(0, 60)}...
                    </p>
                  </div>
                  <Badge 
                    variant="secondary" 
                    className={getStatusColor(post.state)}
                  >
                    {post.state}
                  </Badge>
                </div>
              ))}
              
              {posts.length > maxPosts && (
                <div className="pt-2 border-t">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full text-blue-600 hover:text-blue-700"
                    onClick={() => loadPosts()}
                  >
                    {t('posts.widget.view_all', 'Voir tous les posts')} ({posts.length})
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions rapides */}
      {showQuickActions && (
        <QuickPostActions
          variant="horizontal"
          showLabels={false}
          className="mb-4"
        />
      )}

      {/* Statistiques rapides */}
      {stats && (
        <Card>
          <CardContent className="p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              {t('posts.widget.stats_title', 'Aperçu des posts')}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.totalPosts}</div>
                <div className="text-xs text-gray-500">{t('posts.stats.total', 'Total')}</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{stats.publishedPosts}</div>
                <div className="text-xs text-gray-500">{t('posts.stats.published', 'Publiés')}</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{stats.scheduledPosts}</div>
                <div className="text-xs text-gray-500">{t('posts.stats.scheduled', 'Programmés')}</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600">{stats.draftPosts}</div>
                <div className="text-xs text-gray-500">{t('posts.stats.drafts', 'Brouillons')}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
