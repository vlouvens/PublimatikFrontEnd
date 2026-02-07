'use client'

import { useState } from 'react'
import { DashboardLayoutNew } from '@/components/dashboard/layout-new'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Lightbulb, RefreshCw, Copy, Plus, Sparkles } from 'lucide-react'

interface Idea {
  title: string
  content: string
  platform: string[]
  tags: string[]
}

export default function IdeasPage() {
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGenerateIdeas = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/ai/suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          industry: 'général',
          tone: 'professionnel',
          platform: 'all',
          count: 5,
        }),
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la génération des idées')
      }

      const result = await response.json()
      if (result.suggestions) {
        setIdeas(result.suggestions)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopyIdea = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  const handleCreatePost = (idea: Idea) => {
    const params = new URLSearchParams({
      title: idea.title,
      content: idea.content,
      platform: JSON.stringify(idea.platform),
      tags: JSON.stringify(idea.tags),
    })
    window.location.href = `/dashboard?${params.toString()}`
  }

  return (
    <DashboardLayoutNew>
      <div className='space-y-8'>
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold text-gray-900'>
              Générateur d&apos;idées IA
            </h1>
            <p className='text-gray-600 mt-1'>
              Laissez l&apos;intelligence artificielle vous inspirer pour vos
              prochaines publications
            </p>
          </div>
          <Button
            onClick={handleGenerateIdeas}
            disabled={isLoading}
            className='flex items-center gap-2'
          >
            {isLoading ? (
              <RefreshCw className='h-4 w-4 animate-spin' />
            ) : (
              <Sparkles className='h-4 w-4' />
            )}
            <span>{isLoading ? 'Génération...' : 'Générer des idées'}</span>
          </Button>
        </div>

        {ideas.length === 0 && !isLoading && (
          <Card className='p-12 text-center'>
            <Lightbulb className='h-16 w-16 text-gray-300 mx-auto mb-4' />
            <h2 className='text-xl font-semibold text-gray-900 mb-2'>
              Prêt à créer du contenu ?
            </h2>
            <p className='text-gray-600 mb-6'>
              Cliquez sur &quot;Générer des idées&quot; pour obtenir 5
              suggestions de contenu personnalisées
            </p>
            <Button onClick={handleGenerateIdeas} size='lg'>
              <Sparkles className='h-5 w-5 mr-2' />
              Générer mes premières idées
            </Button>
          </Card>
        )}

        {isLoading && (
          <Card className='p-12 text-center'>
            <div className='flex items-center justify-center space-x-2 mb-4'>
              <RefreshCw className='h-8 w-8 animate-spin text-blue-600' />
            </div>
            <h2 className='text-xl font-semibold text-gray-900 mb-2'>
              Génération d&apos;idées en cours...
            </h2>
            <p className='text-gray-600'>
              L&apos;IA travaille sur vos suggestions personnalisées
            </p>
          </Card>
        )}

        {error && (
          <Card className='p-8 text-center border-red-200 bg-red-50'>
            <div className='text-red-600 mb-4'>
              <p className='font-medium'>Erreur lors de la génération</p>
              <p className='text-sm'>{error}</p>
            </div>
            <Button
              onClick={handleGenerateIdeas}
              variant='outline'
              className='text-red-600 border-red-300 hover:bg-red-50'
            >
              Réessayer
            </Button>
          </Card>
        )}

        {ideas.length > 0 && !isLoading && (
          <div className='space-y-6'>
            <div className='flex items-center justify-between'>
              <h2 className='text-xl font-semibold text-gray-900'>
                Idées générées ({ideas.length})
              </h2>
              <Button
                onClick={handleGenerateIdeas}
                disabled={isLoading}
                variant='outline'
                className='flex items-center gap-2'
              >
                <RefreshCw className='h-4 w-4' />
                Régénérer
              </Button>
            </div>

            <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
              {ideas.map((idea, index) => (
                <Card
                  key={index}
                  className='p-6 hover:shadow-md transition-shadow'
                >
                  <div className='space-y-4'>
                    <div>
                      <h3 className='font-semibold text-gray-900 mb-2'>
                        {idea.title}
                      </h3>
                      <p className='text-gray-600 text-sm leading-relaxed'>
                        {idea.content}
                      </p>
                    </div>

                    {idea.platform && idea.platform.length > 0 && (
                      <div className='flex flex-wrap gap-1'>
                        {idea.platform.map((platform, idx) => (
                          <span
                            key={idx}
                            className='px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full'
                          >
                            {platform}
                          </span>
                        ))}
                      </div>
                    )}

                    {idea.tags && idea.tags.length > 0 && (
                      <div className='flex flex-wrap gap-1'>
                        {idea.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className='px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full'
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className='flex gap-2 pt-2'>
                      <Button
                        size='sm'
                        variant='outline'
                        onClick={() => handleCopyIdea(idea.content)}
                        className='flex-1'
                      >
                        <Copy className='h-4 w-4 mr-1' />
                        Copier
                      </Button>
                      <Button
                        size='sm'
                        onClick={() => handleCreatePost(idea)}
                        className='flex-1'
                      >
                        <Plus className='h-4 w-4 mr-1' />
                        Créer
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayoutNew>
  )
}
