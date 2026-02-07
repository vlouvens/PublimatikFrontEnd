'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

import { AISuggestions } from '@/components/dashboard/ai-suggestions'
import { PostModal } from '@/components/dashboard/post-modal-new'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Sparkles,
  Lightbulb,
  TrendingUp,
  Target,
  Users,
  Calendar,
  Plus,
  Wand2,
  RefreshCw,
  Brain,
  Zap,
  Stars,
  MessageSquare,
  BarChart3,
  Clock,
  Copy,
  Share2,
  BookOpen,
  Rocket,
  Filter,
} from 'lucide-react'

interface AISuggestion {
  id: string
  type: 'content' | 'optimization' | 'trending' | 'schedule'
  title: string
  description: string
  content?: string
  confidence: number
  tags: string[]
  platforms: string[]
  estimatedEngagement: number
  createdAt: string
}

export default function AISuggestionsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [prompt, setPrompt] = useState('')
  const [filter, setFilter] = useState('all')
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const [selectedSuggestion, setSelectedSuggestion] =
    useState<AISuggestion | null>(null)

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      console.log('[AI] Aucune session - chargement des données de démo')
      // Charger des données de démo au lieu de rediriger
      loadDemoSuggestions()
      return
    }
    loadSuggestions()
  }, [session, status, router])

  const loadDemoSuggestions = () => {
    console.log('[AI] Chargement des suggestions de démonstration')
    
    // Suggestions de démo
    const demoSuggestions: AISuggestion[] = [
      {
        id: '1',
        type: 'content',
        title: 'Tendances marketing digital 2024',
        description:
          "Créez un post sur les dernières tendances du marketing digital avec focus sur l'IA et l'automatisation",
        content:
          'Le marketing digital évolue rapidement en 2024. Voici les 5 tendances clés à suivre :\n\n1. Intelligence artificielle conversationnelle\n2. Personnalisation hyper-ciblée\n3. Marketing vidéo interactif\n4. Commerce vocal\n5. Réalité augmentée en retail\n\nQuelle tendance impacte le plus votre stratégie ? 🚀\n\n#MarketingDigital #IA #Tendances2024',
        confidence: 92,
        tags: ['marketing', 'IA', 'tendances'],
        platforms: ['linkedin', 'twitter'],
        estimatedEngagement: 8.5,
        createdAt: new Date().toISOString(),
      },
      {
        id: '2',
        type: 'optimization',
        title: 'Optimisation horaire publication',
        description:
          'Vos posts LinkedIn performent 40% mieux entre 8h-10h. Planifiez vos contenus B2B sur cette créance.',
        confidence: 85,
        tags: ['optimisation', 'horaires'],
        platforms: ['linkedin'],
        estimatedEngagement: 12.3,
        createdAt: new Date().toISOString(),
      },
      {
        id: '3',
        type: 'trending',
        title: 'Sujet tendance: Cybersécurité',
        description:
          'Le sujet "cybersécurité" est en hausse de 150% cette semaine. Créez du contenu éducatif sur ce thème.',
        content:
          "🔒 Cybersécurité : 5 réflexes essentiels pour protéger votre entreprise\n\nAvec l'augmentation des cyberattaques (+40% en 2024), la sécurité numérique n'est plus une option.\n\n✅ Mise à jour régulière des logiciels\n✅ Authentification à deux facteurs\n✅ Formation des équipes\n✅ Sauvegardes automatisées\n✅ Audit de sécurité mensuel\n\nQuelle mesure avez-vous mise en place récemment ?\n\n#Cybersécurité #EntrepriseSécurisée #Prevention",
        confidence: 78,
        tags: ['cybersécurité', 'sécurité', 'entreprise'],
        platforms: ['linkedin', 'twitter'],
        estimatedEngagement: 15.7,
        createdAt: new Date().toISOString(),
      },
      {
        id: '4',
        type: 'schedule',
        title: 'Planification intelligente',
        description:
          'Votre audience est plus active le mardi et jeudi. Concentrez 60% de vos publications sur ces jours.',
        confidence: 88,
        tags: ['planification', 'audience'],
        platforms: ['facebook', 'instagram'],
        estimatedEngagement: 9.2,
        createdAt: new Date().toISOString(),
      },
    ]
    setSuggestions(demoSuggestions)
    setLoading(false)
  }

  const loadSuggestions = async () => {
    try {
      // Simulation de suggestions IA
      const mockSuggestions: AISuggestion[] = [
        {
          id: '1',
          type: 'content',
          title: 'Tendances marketing digital 2024',
          description:
            "Créez un post sur les dernières tendances du marketing digital avec focus sur l'IA et l'automatisation",
          content:
            'Le marketing digital évolue rapidement en 2024. Voici les 5 tendances clés à suivre :\n\n1. Intelligence artificielle conversationnelle\n2. Personnalisation hyper-ciblée\n3. Marketing vidéo interactif\n4. Commerce vocal\n5. Réalité augmentée en retail\n\nQuelle tendance impacte le plus votre stratégie ? 🚀\n\n#MarketingDigital #IA #Tendances2024',
          confidence: 92,
          tags: ['marketing', 'IA', 'tendances'],
          platforms: ['linkedin', 'twitter'],
          estimatedEngagement: 8.5,
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          type: 'optimization',
          title: 'Optimisation des posts LinkedIn',
          description:
            'Améliorez vos posts LinkedIn avec des techniques de copywriting avancées',
          content:
            'Pour maximiser l\'engagement sur LinkedIn :\n\n1. Commencez par une question accrocheuse\n2. Utilisez des listes à puces pour la lisibilité\n3. Ajoutez des données chiffrées\n4. Terminez par un call-to-action clair\n5. Utilisez des emojis stratégiquement\n\n#LinkedInTips #Copywriting #Engagement',
          confidence: 88,
          tags: ['linkedin', 'optimisation', 'copywriting'],
          platforms: ['linkedin'],
          estimatedEngagement: 7.2,
          createdAt: new Date().toISOString(),
        },
      ]
      setSuggestions(mockSuggestions)
    } catch (error) {
      console.error('Erreur lors du chargement des suggestions:', error)
      // En cas d'erreur, charger les données de démo
      loadDemoSuggestions()
    } finally {
      setLoading(false)
    }
  }

  const generateCustomSuggestion = async () => {
    if (!prompt.trim()) return

    setGenerating(true)
    try {
      // Simulation de génération IA
      await new Promise(resolve => setTimeout(resolve, 2000))

      const newSuggestion: AISuggestion = {
        id: Date.now().toString(),
        type: 'content',
        title: `Suggestion personnalisée: ${prompt.slice(0, 50)}...`,
        description: `Contenu généré basé sur votre demande: "${prompt}"`,
        content: `Voici une suggestion de contenu basée sur votre demande :\n\n"${prompt}"\n\n[Contenu généré par IA]\n\nCette suggestion est optimisée pour votre audience et vos objectifs marketing.\n\n#IA #ContenuPersonnalisé #Marketing`,
        confidence: 85,
        tags: ['personnalisé', 'IA'],
        platforms: ['linkedin', 'twitter'],
        estimatedEngagement: 7.8,
        createdAt: new Date().toISOString(),
      }

      setSuggestions([newSuggestion, ...suggestions])
      setPrompt('')
    } catch (error) {
      console.error('Erreur lors de la génération:', error)
    } finally {
      setGenerating(false)
    }
  }

  const refreshSuggestions = async () => {
    setLoading(true)
    await loadSuggestions()
  }

  const applySuggestion = (suggestion: AISuggestion) => {
    // Stocker la suggestion sélectionnée et ouvrir le modal
    setSelectedSuggestion(suggestion)
    setIsPostModalOpen(true)
  }

  const handlePostSaved = () => {
    setIsPostModalOpen(false)
    setSelectedSuggestion(null)
    // Optionnel: afficher une notification de succès
  }

  const handleCloseModal = () => {
    setIsPostModalOpen(false)
    setSelectedSuggestion(null)
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'content':
        return <Lightbulb className='h-5 w-5' />
      case 'optimization':
        return <TrendingUp className='h-5 w-5' />
      case 'trending':
        return <Target className='h-5 w-5' />
      case 'schedule':
        return <Calendar className='h-5 w-5' />
      default:
        return <Sparkles className='h-5 w-5' />
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'content':
        return 'Contenu'
      case 'optimization':
        return 'Optimisation'
      case 'trending':
        return 'Tendance'
      case 'schedule':
        return 'Planification'
      default:
        return 'Suggestion'
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'content':
        return 'bg-blue-100 text-blue-800'
      case 'optimization':
        return 'bg-green-100 text-green-800'
      case 'trending':
        return 'bg-red-100 text-red-800'
      case 'schedule':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredSuggestions = suggestions.filter(
    suggestion => filter === 'all' || suggestion.type === filter
  )

  if (status === 'loading' || loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600'></div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-900'>
      {/* Header moderne avec effet glassmorphism */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className='sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-white/20 dark:border-slate-700/30 shadow-lg'
      >
        <div className='max-w-7xl mx-auto px-6 py-6'>
          <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between'>
            <div className='flex items-center gap-4 mb-4 lg:mb-0'>
              <div className='relative group'>
                <div className='absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl blur-lg opacity-75 group-hover:opacity-100 transition-opacity'></div>
                <div className='relative p-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl shadow-2xl'>
                  <Brain className='w-8 h-8 text-white' />
                </div>
                <div className='absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center'>
                  <Sparkles className='w-3 h-3 text-yellow-800' />
                </div>
              </div>
              <div>
                <h1 className='text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent'>
                  Intelligence Artificielle
                </h1>
                <p className='text-slate-600 dark:text-slate-400 text-lg'>
                  Suggestions intelligentes pour booster votre contenu
                </p>
              </div>
            </div>

            <div className='flex gap-3'>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant='outline'
                  onClick={refreshSuggestions}
                  className='gap-2 border-slate-300 hover:bg-slate-50'
                >
                  <RefreshCw className='h-4 w-4' />
                  Actualiser
                </Button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Badge className='bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 px-4 py-2 text-sm'>
                  🤖 IA Active
                </Badge>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className='max-w-7xl mx-auto px-6 py-8 pt-24 space-y-8'>
        {/* Générateur personnalisé modernisé */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className='relative overflow-hidden border-0 shadow-2xl bg-gradient-to-r from-white/90 to-slate-50/90 dark:from-slate-800/90 dark:to-slate-700/90 backdrop-blur-xl'>
            <div className='absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10' />
            <div className='relative p-8'>
              <div className='flex items-center gap-3 mb-6'>
                <div className='p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl shadow-lg'>
                  <Wand2 className='h-6 w-6 text-white' />
                </div>
                <div>
                  <h3 className='text-2xl font-bold text-slate-800 dark:text-white'>
                    Créateur de contenu IA
                  </h3>
                  <p className='text-slate-600 dark:text-slate-400'>
                    Décrivez votre idée et laissez l'IA créer le contenu parfait
                  </p>
                </div>
              </div>

              <div className='flex gap-4'>
                <div className='flex-1'>
                  <Input
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Décrivez votre idée de contenu..."
                    className='w-full p-4 text-lg border-slate-300 focus:border-purple-500 focus:ring-purple-500'
                    onKeyPress={(e) => e.key === 'Enter' && generateCustomSuggestion()}
                  />
                </div>
                <Button
                  onClick={generateCustomSuggestion}
                  disabled={generating || !prompt.trim()}
                  className='px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold shadow-lg'
                >
                  {generating ? (
                    <>
                      <RefreshCw className='h-5 w-5 mr-2 animate-spin' />
                      Génération...
                    </>
                  ) : (
                    <>
                      <Sparkles className='h-5 w-5 mr-2' />
                      Générer
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Filtres et suggestions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className='space-y-6'
        >
          {/* Filtres */}
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <Filter className='h-5 w-5 text-slate-500' />
              <span className='text-slate-600 dark:text-slate-400'>Filtrer par type:</span>
              <div className='flex gap-2'>
                {['all', 'content', 'optimization', 'trending', 'schedule'].map((type) => (
                  <Button
                    key={type}
                    variant={filter === type ? 'default' : 'outline'}
                    size='sm'
                    onClick={() => setFilter(type)}
                    className={filter === type ? 'bg-purple-500 hover:bg-purple-600' : ''}
                  >
                    {getTypeLabel(type)}
                  </Button>
                ))}
              </div>
            </div>
            <div className='flex items-center gap-2 text-slate-500'>
              <Users className='h-4 w-4' />
              <span className='text-sm'>{filteredSuggestions.length} suggestions</span>
            </div>
          </div>

          {/* Liste des suggestions */}
          {filteredSuggestions.length === 0 ? (
            <div className='text-center py-12'>
              <Brain className='mx-auto h-16 w-16 text-slate-400 mb-4' />
              <h3 className='text-lg font-medium text-slate-900 dark:text-white mb-2'>
                Aucune suggestion trouvée
              </h3>
              <p className='text-slate-500 dark:text-slate-400'>
                Essayez de changer les filtres ou générez une nouvelle suggestion
              </p>
            </div>
          ) : (
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
              <AnimatePresence>
                {filteredSuggestions.map((suggestion) => (
                  <motion.div
                    key={suggestion.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ y: -5 }}
                    className='h-full'
                  >
                    <Card className='h-full p-6 hover:shadow-xl transition-all duration-300 border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm'>
                      <div className='flex flex-col h-full'>
                        {/* Header avec type et confiance */}
                        <div className='flex items-start justify-between mb-4'>
                          <Badge className={`${getTypeColor(suggestion.type)} text-xs font-medium`}>
                            {getTypeIcon(suggestion.type)}
                            {getTypeLabel(suggestion.type)}
                          </Badge>
                          <div className='flex items-center gap-1 text-xs text-slate-500'>
                            <BarChart3 className='h-3 w-3' />
                            <span>{suggestion.confidence}%</span>
                          </div>
                        </div>

                        {/* Titre et description */}
                        <div className='mb-4'>
                          <h3 className='font-semibold text-slate-900 dark:text-white mb-2 line-clamp-2'>
                            {suggestion.title}
                          </h3>
                          <p className='text-sm text-slate-600 dark:text-slate-400 line-clamp-3'>
                            {suggestion.description}
                          </p>
                        </div>

                        {/* Contenu si disponible */}
                        {suggestion.content && (
                          <div className='mb-4 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg'>
                            <p className='text-sm text-slate-700 dark:text-slate-300 line-clamp-4'>
                              {suggestion.content}
                            </p>
                          </div>
                        )}

                        {/* Plateformes */}
                        {suggestion.platforms.length > 0 && (
                          <div className='flex flex-wrap gap-1 mb-4'>
                            {suggestion.platforms.map((platform) => (
                              <Badge
                                key={platform}
                                variant='outline'
                                className='text-xs bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                              >
                                {platform}
                              </Badge>
                            ))}
                          </div>
                        )}

                        {/* Tags compacts */}
                        {suggestion.tags.length > 0 && (
                          <div className='flex flex-wrap gap-1 mb-4'>
                            {suggestion.tags.slice(0, 3).map(tag => (
                              <motion.span
                                key={tag}
                                whileHover={{ scale: 1.05 }}
                                className='bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-indigo-900/50 dark:to-purple-900/50 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded-full text-xs font-medium border border-indigo-200 dark:border-indigo-700'
                              >
                                #{tag}
                              </motion.span>
                            ))}
                            {suggestion.tags.length > 3 && (
                              <span className='text-xs text-slate-500 dark:text-slate-400 px-2 py-1'>
                                +{suggestion.tags.length - 3}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Actions en bas */}
                        <div className='mt-auto'>
                          <div className='flex gap-2 mb-3'>
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className='flex-1'
                            >
                              <Button
                                onClick={() => applySuggestion(suggestion)}
                                className='w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white shadow-lg py-2 rounded-lg text-sm font-semibold'
                              >
                                <Rocket className='h-3 w-3 mr-1' />
                                Utiliser
                              </Button>
                            </motion.div>
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <Button
                                variant='outline'
                                className='border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 p-2 rounded-lg'
                              >
                                <Copy className='h-3 w-3' />
                              </Button>
                            </motion.div>
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <Button
                                variant='outline'
                                className='border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 p-2 rounded-lg'
                              >
                                <Share2 className='h-3 w-3' />
                              </Button>
                            </motion.div>
                          </div>

                          {/* Footer compact */}
                          <div className='flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-700'>
                            <div className='flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400'>
                              <Clock className='h-3 w-3' />
                              <span>
                                Créé{' '}
                                {new Date(
                                  suggestion.createdAt
                                ).toLocaleDateString('fr-FR')}
                              </span>
                            </div>
                            <div className='flex items-center gap-1'>
                              <Stars className='h-3 w-3 text-yellow-500' />
                              <span className='text-xs font-medium text-slate-600 dark:text-slate-400'>
                                Premium
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>

      {/* Post Modal */}
      <PostModal
        isOpen={isPostModalOpen}
        onClose={handleCloseModal}
        onSave={handlePostSaved}
        aiSuggestion={selectedSuggestion}
      />
    </div>
  )
}
