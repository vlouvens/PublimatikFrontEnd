'use client'

import { useState } from 'react'
import { useQuery } from 'react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { X, Sparkles, Lightbulb, RefreshCw } from 'lucide-react'

interface AISuggestion {
  id: string
  title: string
  content: string
  category: string
  platform: string[]
  tags: string[]
}

interface AISuggestionsProps {
  isOpen: boolean
  onClose: () => void
  onSelectSuggestion: (suggestion: AISuggestion) => void
}

export function AISuggestions({
  isOpen,
  onClose,
  onSelectSuggestion,
}: AISuggestionsProps) {
  const [filters, setFilters] = useState({
    industry: '',
    tone: 'professionnel',
    platform: [] as string[],
    count: 5,
  })

  const {
    data: suggestionsData,
    isLoading,
    refetch,
  } = useQuery(
    ['ai-suggestions', filters],
    async () => {
      const response = await fetch('/api/ai/suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(filters),
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la génération des suggestions')
      }

      return response.json()
    },
    {
      enabled: isOpen,
      staleTime: 0, // Always fetch fresh data
    }
  )

  const platforms = [
    { value: 'FACEBOOK', label: 'Facebook' },
    { value: 'INSTAGRAM', label: 'Instagram' },
    { value: 'TWITTER', label: 'Twitter' },
    { value: 'LINKEDIN', label: 'LinkedIn' },
    { value: 'BLOG', label: 'Blog' },
    { value: 'EMAIL', label: 'Email' },
  ]

  const industries = [
    'Restaurant / Café',
    'Commerce de détail',
    'Services professionnels',
    'Beauté / Bien-être',
    'Immobilier',
    'Santé',
    'Éducation',
    'Sport / Fitness',
    'Tourisme',
    'Technologie',
    'Autre',
  ]

  const tones = [
    { value: 'professionnel', label: 'Professionnel' },
    { value: 'décontracté', label: 'Décontracté' },
    { value: 'amical', label: 'Amical' },
    { value: 'informatif', label: 'Informatif' },
    { value: 'inspirant', label: 'Inspirant' },
  ]

  const handlePlatformToggle = (platform: string) => {
    const newPlatforms = filters.platform.includes(platform)
      ? filters.platform.filter(p => p !== platform)
      : [...filters.platform, platform]

    setFilters(prev => ({ ...prev, platform: newPlatforms }))
  }

  const handleGenerate = () => {
    refetch()
  }

  if (!isOpen) return null

  return (
    <div className='fixed inset-0 z-50 overflow-y-auto'>
      <div className='flex min-h-screen items-center justify-center p-4'>
        <div
          className='fixed inset-0 bg-black bg-opacity-25'
          onClick={onClose}
        />

        <Card className='relative w-full max-w-4xl max-h-[90vh] overflow-y-auto'>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='flex items-center gap-2'>
              <Sparkles className='h-5 w-5 text-blue-600' />
              Suggestions de contenu IA
            </CardTitle>
            <Button
              variant='ghost'
              size='sm'
              onClick={onClose}
              className='h-6 w-6 p-0'
            >
              <X className='h-4 w-4' />
            </Button>
          </CardHeader>

          <CardContent>
            {/* Filters */}
            <div className='space-y-4 p-4 bg-gray-50 rounded-lg mb-6'>
              <h3 className='text-sm font-medium text-gray-700'>
                Personnalisez vos suggestions
              </h3>

              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                {/* Industry */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>
                    Secteur d'activité
                  </label>
                  <select
                    value={filters.industry}
                    onChange={e =>
                      setFilters(prev => ({
                        ...prev,
                        industry: e.target.value,
                      }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  >
                    <option value=''>Tous les secteurs</option>
                    {industries.map(industry => (
                      <option key={industry} value={industry}>
                        {industry}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tone */}
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>
                    Ton de communication
                  </label>
                  <select
                    value={filters.tone}
                    onChange={e =>
                      setFilters(prev => ({ ...prev, tone: e.target.value }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  >
                    {tones.map(tone => (
                      <option key={tone.value} value={tone.value}>
                        {tone.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Platforms */}
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  Plateformes ciblées (optionnel)
                </label>
                <div className='flex flex-wrap gap-2'>
                  {platforms.map(platform => (
                    <label
                      key={platform.value}
                      className='flex items-center space-x-2 cursor-pointer'
                    >
                      <input
                        type='checkbox'
                        checked={filters.platform.includes(platform.value)}
                        onChange={() => handlePlatformToggle(platform.value)}
                        className='rounded border-gray-300 text-blue-600 focus:ring-blue-500'
                      />
                      <span className='text-sm text-gray-700'>
                        {platform.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <div className='flex justify-end'>
                <Button
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className='flex items-center gap-2'
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
                  />
                  {isLoading ? 'Génération...' : 'Générer des idées'}
                </Button>
              </div>
            </div>

            {/* Suggestions */}
            {isLoading ? (
              <div className='space-y-4'>
                {[...Array(3)].map((_, i) => (
                  <Card key={i}>
                    <CardContent className='p-4'>
                      <div className='animate-pulse'>
                        <div className='h-4 bg-gray-200 rounded w-3/4 mb-2'></div>
                        <div className='h-3 bg-gray-200 rounded w-full mb-1'></div>
                        <div className='h-3 bg-gray-200 rounded w-5/6'></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : suggestionsData?.suggestions?.length > 0 ? (
              <div className='space-y-4'>
                <div className='flex items-center justify-between'>
                  <h3 className='text-lg font-medium text-gray-900'>
                    Suggestions générées
                  </h3>
                  <span className='text-sm text-gray-500'>
                    {suggestionsData.suggestions.length} idées
                  </span>
                </div>

                {suggestionsData.suggestions.map((suggestion: AISuggestion) => (
                  <Card
                    key={suggestion.id}
                    className='hover:shadow-md transition-shadow'
                  >
                    <CardContent className='p-4'>
                      <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                          <h4 className='font-medium text-gray-900 mb-2'>
                            {suggestion.title}
                          </h4>
                          <p className='text-sm text-gray-600 mb-3 line-clamp-3'>
                            {suggestion.content}
                          </p>

                          <div className='flex items-center gap-4 text-xs text-gray-500'>
                            <span className='bg-blue-100 text-blue-800 px-2 py-1 rounded'>
                              {suggestion.category}
                            </span>
                            {suggestion.platform?.length > 0 && (
                              <span>
                                Plateformes: {suggestion.platform.join(', ')}
                              </span>
                            )}
                            {suggestion.tags?.length > 0 && (
                              <span>Tags: {suggestion.tags.join(', ')}</span>
                            )}
                          </div>
                        </div>

                        <Button
                          size='sm'
                          onClick={() => onSelectSuggestion(suggestion)}
                          className='ml-4 flex items-center gap-1'
                        >
                          <Lightbulb className='h-3 w-3' />
                          Utiliser
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className='text-center py-8'>
                <Sparkles className='h-12 w-12 text-gray-400 mx-auto mb-4' />
                <h3 className='text-lg font-medium text-gray-900 mb-2'>
                  Aucune suggestion pour le moment
                </h3>
                <p className='text-gray-500 mb-4'>
                  Ajustez vos filtres et cliquez sur "Générer des idées" pour
                  obtenir des suggestions personnalisées.
                </p>
                <Button onClick={handleGenerate} disabled={isLoading}>
                  Générer des idées
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
