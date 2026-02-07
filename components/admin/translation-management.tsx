'use client'

import React, { useState, useEffect } from 'react'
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
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Plus,
  Edit3,
  Trash2,
  Save,
  X,
  Search,
  Filter,
  Download,
  Upload,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle,
  Globe,
  Tag,
  Hash,
} from 'lucide-react'
import { useI18n } from '@/components/providers/InternationalizationProvider'
import type { DynamicText } from '@/hooks/useInternationalization'

// Interface pour une traduction en cours d'édition
interface EditingTranslation extends Partial<DynamicText> {
  isNew?: boolean
}

export const TranslationManagement: React.FC = () => {
  const { t } = useI18n()
  const [translations, setTranslations] = useState<DynamicText[]>([])
  const [filteredTranslations, setFilteredTranslations] = useState<
    DynamicText[]
  >([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // États de filtrage et recherche
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [showOnlyActive, setShowOnlyActive] = useState(true)

  // États d'édition
  const [editingTranslation, setEditingTranslation] =
    useState<EditingTranslation | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  // Catégories disponibles
  const categories = [
    'all',
    'common',
    'dashboard',
    'posts',
    'analytics',
    'settings',
    'profile',
    'subscription',
    'auth',
    'navigation',
    'errors',
    'success',
  ]

  // Charger les traductions
  const loadTranslations = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/translations')
      const data = await response.json()

      if (data.success) {
        setTranslations(data.translations)
      } else {
        setError('Erreur lors du chargement des traductions')
      }
    } catch (err) {
      console.error('Failed to load translations:', err)
      setError('Erreur de connexion')
    } finally {
      setLoading(false)
    }
  }

  // Filtrer les traductions
  useEffect(() => {
    let filtered = translations

    // Filtrer par terme de recherche
    if (searchTerm) {
      filtered = filtered.filter(
        t =>
          t.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.fr.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.en.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.category.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filtrer par catégorie
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(t => t.category === selectedCategory)
    }

    // Filtrer par statut actif
    if (showOnlyActive) {
      filtered = filtered.filter(t => t.isActive)
    }

    setFilteredTranslations(filtered)
  }, [translations, searchTerm, selectedCategory, showOnlyActive])

  // Sauvegarder une traduction
  const saveTranslation = async (translation: EditingTranslation) => {
    try {
      setSaving(true)
      setError(null)

      const url = translation.isNew
        ? '/api/translations'
        : `/api/translations/${translation.id}`
      const method = translation.isNew ? 'POST' : 'PATCH'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: translation.key,
          fr: translation.fr,
          en: translation.en,
          category: translation.category,
          isActive: translation.isActive,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setSuccess(
          translation.isNew ? 'Traduction créée' : 'Traduction mise à jour'
        )
        setEditingTranslation(null)
        setIsCreating(false)
        await loadTranslations()

        // Effacer le message de succès après 3 secondes
        setTimeout(() => setSuccess(null), 3000)
      } else {
        setError(data.error || 'Erreur lors de la sauvegarde')
      }
    } catch (err) {
      console.error('Failed to save translation:', err)
      setError('Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  // Supprimer une traduction
  const deleteTranslation = async (id: string) => {
    if (!confirm(t('confirm.delete'))) return

    try {
      setSaving(true)
      const response = await fetch(`/api/translations/${id}`, {
        method: 'DELETE',
      })
      const data = await response.json()

      if (data.success) {
        setSuccess('Traduction supprimée')
        await loadTranslations()
        setTimeout(() => setSuccess(null), 3000)
      } else {
        setError(data.error || 'Erreur lors de la suppression')
      }
    } catch (err) {
      console.error('Failed to delete translation:', err)
      setError('Erreur lors de la suppression')
    } finally {
      setSaving(false)
    }
  }

  // Charger les traductions au montage
  useEffect(() => {
    loadTranslations()
  }, [])

  // Interface d'édition
  const renderEditForm = () => {
    if (!editingTranslation && !isCreating) return null

    const current = editingTranslation || {
      key: '',
      fr: '',
      en: '',
      category: 'common',
      isActive: true,
      isNew: true,
    }

    return (
      <Card className='mb-6'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Globe className='h-5 w-5' />
            {current.isNew ? 'Nouvelle traduction' : 'Modifier la traduction'}
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium mb-2'>Clé</label>
              <Input
                value={current.key || ''}
                onChange={e =>
                  setEditingTranslation({
                    ...current,
                    key: e.target.value,
                  })
                }
                placeholder='ex: dashboard.welcome'
              />
            </div>
            <div>
              <label className='block text-sm font-medium mb-2'>
                Catégorie
              </label>
              <Select
                value={current.category || 'common'}
                onValueChange={value =>
                  setEditingTranslation({
                    ...current,
                    category: value,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories
                    .filter(c => c !== 'all')
                    .map(category => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium mb-2'>
              Traduction française
            </label>
            <Textarea
              value={current.fr || ''}
              onChange={e =>
                setEditingTranslation({
                  ...current,
                  fr: e.target.value,
                })
              }
              placeholder='Texte en français'
              rows={2}
            />
          </div>

          <div>
            <label className='block text-sm font-medium mb-2'>
              Traduction anglaise
            </label>
            <Textarea
              value={current.en || ''}
              onChange={e =>
                setEditingTranslation({
                  ...current,
                  en: e.target.value,
                })
              }
              placeholder='English text'
              rows={2}
            />
          </div>

          <div className='flex items-center space-x-2'>
            <Switch
              checked={current.isActive !== false}
              onCheckedChange={checked =>
                setEditingTranslation({
                  ...current,
                  isActive: checked,
                })
              }
            />
            <label className='text-sm font-medium'>Active</label>
          </div>

          <div className='flex gap-2'>
            <Button
              onClick={() => saveTranslation(current)}
              disabled={saving || !current.key || !current.fr || !current.en}
            >
              {saving ? (
                <Loader2 className='h-4 w-4 mr-2 animate-spin' />
              ) : (
                <Save className='h-4 w-4 mr-2' />
              )}
              {t('common.save')}
            </Button>
            <Button
              variant='outline'
              onClick={() => {
                setEditingTranslation(null)
                setIsCreating(false)
              }}
            >
              <X className='h-4 w-4 mr-2' />
              {t('common.cancel')}
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Globe className='h-5 w-5' />
            Gestion des traductions dynamiques
          </CardTitle>
          <CardDescription>
            Gérez les textes dynamiques de l'application qui sont récupérés
            depuis l'API
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Messages de succès/erreur */}
          {success && (
            <div className='flex items-center gap-2 p-3 mb-4 bg-green-50 text-green-800 rounded-lg border border-green-200'>
              <CheckCircle className='h-4 w-4' />
              {success}
            </div>
          )}

          {error && (
            <div className='flex items-center gap-2 p-3 mb-4 bg-red-50 text-red-800 rounded-lg border border-red-200'>
              <AlertCircle className='h-4 w-4' />
              {error}
            </div>
          )}

          {/* Barre d'outils */}
          <div className='flex flex-col sm:flex-row gap-4 mb-6'>
            <div className='flex-1'>
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4' />
                <Input
                  placeholder='Rechercher par clé, texte ou catégorie...'
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className='pl-10'
                />
              </div>
            </div>

            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className='w-40'>
                <Filter className='h-4 w-4 mr-2' />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>Toutes</SelectItem>
                {categories
                  .filter(c => c !== 'all')
                  .map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>

            <div className='flex items-center space-x-2'>
              <Switch
                checked={showOnlyActive}
                onCheckedChange={setShowOnlyActive}
              />
              <label className='text-sm'>Actives seulement</label>
            </div>

            <Button
              onClick={() => setIsCreating(true)}
              className='flex items-center gap-2'
            >
              <Plus className='h-4 w-4' />
              Nouvelle
            </Button>
          </div>

          {/* Formulaire d'édition */}
          {renderEditForm()}

          {/* Liste des traductions */}
          {loading ? (
            <div className='flex items-center justify-center p-8'>
              <Loader2 className='h-6 w-6 animate-spin mr-2' />
              Chargement des traductions...
            </div>
          ) : (
            <div className='space-y-2'>
              <div className='text-sm text-gray-500 mb-4'>
                {filteredTranslations.length} traduction(s) trouvée(s)
              </div>

              {filteredTranslations.map(translation => (
                <Card key={translation.id} className='p-4'>
                  <div className='flex items-start justify-between gap-4'>
                    <div className='flex-1'>
                      <div className='flex items-center gap-2 mb-2'>
                        <Badge variant='outline' className='text-xs'>
                          <Hash className='h-3 w-3 mr-1' />
                          {translation.key}
                        </Badge>
                        <Badge variant='secondary' className='text-xs'>
                          <Tag className='h-3 w-3 mr-1' />
                          {translation.category}
                        </Badge>
                        {!translation.isActive && (
                          <Badge variant='destructive' className='text-xs'>
                            <EyeOff className='h-3 w-3 mr-1' />
                            Inactive
                          </Badge>
                        )}
                      </div>

                      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                        <div>
                          <div className='flex items-center gap-2 mb-1'>
                            <span className='text-xs font-medium text-gray-500'>
                              🇫🇷 FR
                            </span>
                          </div>
                          <p className='text-sm'>{translation.fr}</p>
                        </div>
                        <div>
                          <div className='flex items-center gap-2 mb-1'>
                            <span className='text-xs font-medium text-gray-500'>
                              🇺🇸 EN
                            </span>
                          </div>
                          <p className='text-sm'>{translation.en}</p>
                        </div>
                      </div>
                    </div>

                    <div className='flex gap-2'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() =>
                          setEditingTranslation({
                            ...translation,
                            isNew: false,
                          })
                        }
                      >
                        <Edit3 className='h-4 w-4' />
                      </Button>
                      <Button
                        variant='destructive'
                        size='sm'
                        onClick={() => deleteTranslation(translation.id)}
                        disabled={saving}
                      >
                        <Trash2 className='h-4 w-4' />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}

              {filteredTranslations.length === 0 && !loading && (
                <div className='text-center p-8 text-gray-500'>
                  Aucune traduction trouvée pour les critères sélectionnés
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
