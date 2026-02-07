'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bot,
  Sparkles,
  MessageSquare,
  Wand2,
  Lightbulb,
  TrendingUp,
  Clock,
  Send,
  Copy,
  Edit,
  Save,
  User,
  MessageCircle,
  Calendar,
  RefreshCw,
  ThumbsUp,
  Star,
  BarChart3,
} from 'lucide-react'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'

interface Message {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: Date
  suggestions?: string[]
}

interface QuickAction {
  id: string
  title: string
  description: string
  icon: React.ComponentType<any>
  prompt: string
  color: string
  bgColor: string
}

interface RecentActivity {
  id: string
  title: string
  description: string
  timestamp: string
  tags: string[]
}

export default function AIAssistantPage() {
  const { t } = useGlobalLocale()
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'assistant',
      content: t('pages.ai_assistant.welcome_message', "Bonjour ! Je suis votre assistant IA pour la création de contenu. Comment puis-je vous aider aujourd'hui ?"),
      timestamp: new Date(),
    },
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const quickActions: QuickAction[] = [
    {
      id: 'linkedin-ideas',
      title: t('pages.ai_assistant.quick_actions.linkedin_ideas.title', 'Idées posts LinkedIn'),
      description: t('pages.ai_assistant.quick_actions.linkedin_ideas.description', 'Générez 5 idées de posts pour LinkedIn sur le marketing digital'),
      icon: Lightbulb,
      prompt:
        "Peux-tu m'aider à créer 3 idées de posts LinkedIn sur le marketing digital ?",
      color: 'text-yellow-600',
      bgColor: 'bg-gradient-to-br from-yellow-400 to-orange-500',
    },
    {
      id: 'improve-text',
      title: t('pages.ai_assistant.quick_actions.improve_text.title', 'Améliorer un texte'),
      description: t('pages.ai_assistant.quick_actions.improve_text.description', "Optimisez le style et l'impact de vos contenus existants"),
      icon: Edit,
      prompt: 'Améliore ce texte de présentation',
      color: 'text-blue-600',
      bgColor: 'bg-gradient-to-br from-blue-400 to-cyan-500',
    },
    {
      id: 'analyze-trends',
      title: t('pages.ai_assistant.quick_actions.analyze_trends.title', 'Analyser les tendances'),
      description: t('pages.ai_assistant.quick_actions.analyze_trends.description', "Identifiez les tendances dans votre secteur d'activité"),
      icon: TrendingUp,
      prompt: 'Analyse les tendances marketing digital 2025',
      color: 'text-green-600',
      bgColor: 'bg-gradient-to-br from-green-400 to-emerald-500',
    },
    {
      id: 'content-planning',
      title: t('pages.ai_assistant.quick_actions.content_planning.title', 'Créer un planning'),
      description: t('pages.ai_assistant.quick_actions.content_planning.description', 'Planifiez votre contenu pour les prochaines semaines'),
      icon: Calendar,
      prompt: 'Crée un planning de contenu pour 2 semaines',
      color: 'text-purple-600',
      bgColor: 'bg-gradient-to-br from-purple-400 to-pink-500',
    },
  ]

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: `Voici ma réponse à votre demande "${inputMessage}". Je peux vous aider à développer cette idée davantage.`,
        timestamp: new Date(),
        suggestions: ['Copier', 'Modifier', 'Sauvegarder'],
      }
      setMessages(prev => [...prev, assistantMessage])
      setIsLoading(false)
    }, 1500)
  }

  const handleQuickAction = (action: QuickAction) => {
    setInputMessage(action.prompt)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-900'>
      {/* Header fixe avec design moderne */}
      <div className='sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-slate-200/20 dark:border-slate-700/20 shadow-sm'>
        <div className='max-w-7xl mx-auto px-6 py-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-4'>
              <div className='relative group'>
                <div className='absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl blur-lg opacity-75 group-hover:opacity-100 transition-opacity'></div>
                <div className='relative p-3 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 rounded-2xl shadow-2xl'>
                  <Bot className='w-8 h-8 text-white' />
                </div>
                <div className='absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-400 border-3 border-white rounded-full animate-pulse shadow-lg'></div>
              </div>
              <div>
                <h1 className='text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text text-transparent'>
                  {t('pages.ai_assistant.title', 'Assistant Créatif IA')}
                </h1>
                <div className='flex items-center gap-2 mt-1'>
                  <div className='w-2 h-2 bg-emerald-400 rounded-full animate-pulse'></div>
                  <p className='text-slate-600 dark:text-slate-400 text-sm font-medium'>
                    {t('pages.ai_assistant.subtitle', 'Prêt à créer du contenu exceptionnel')}
                  </p>
                </div>
              </div>
            </div>

            <div className='flex items-center gap-4'>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Badge className='bg-gradient-to-r from-emerald-500 to-green-500 text-white border-0 px-3 py-1.5 shadow-lg'>
                  🟢 {t('pages.ai_assistant.online', 'En ligne')}
                </Badge>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant='outline'
                  className='gap-2 border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                >
                  <RefreshCw className='w-4 h-4' />
                  {t('pages.ai_assistant.new_chat', 'Nouveau chat')}
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal avec nouveau design */}
      <div className='max-w-7xl mx-auto px-6 py-8'>
        <div className='grid grid-cols-1 xl:grid-cols-4 gap-8'>
          {/* Zone de conversation principale - 3/4 de l'écran */}
          <div className='xl:col-span-3'>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className='bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 dark:border-slate-700/30 overflow-hidden'
            >
              {/* Header de conversation */}
              <div className='bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-blue-500/10 dark:from-indigo-500/20 dark:via-purple-500/20 dark:to-blue-500/20 p-6 border-b border-slate-200/50 dark:border-slate-700/50'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-3'>
                    <MessageCircle className='w-6 h-6 text-indigo-500' />
                    <h2 className='text-xl font-bold text-slate-800 dark:text-white'>
                      {t('pages.ai_assistant.conversation', 'Conversation')}
                    </h2>
                    <Badge className='bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 border-0'>
                      {t('pages.ai_assistant.ai_active', 'IA Active')}
                    </Badge>
                  </div>
                  <div className='flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400'>
                    <Clock className='w-4 h-4' />
                    <span>{t('pages.ai_assistant.real_time', 'En temps réel')}</span>
                  </div>
                </div>
              </div>

              {/* Zone de messages avec scroll */}
              <div className='h-[500px] overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-transparent to-slate-50/30 dark:to-slate-900/30'>
                <AnimatePresence>
                  {messages.map((message, index) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 30, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -30, scale: 0.9 }}
                      transition={{
                        duration: 0.4,
                        ease: 'easeOut',
                        delay: index * 0.1,
                      }}
                      className={`flex gap-4 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {/* Avatar Assistant */}
                      {message.type === 'assistant' && (
                        <motion.div
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          className='flex-shrink-0'
                        >
                          <div className='w-12 h-12 bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg'>
                            <Bot className='w-6 h-6 text-white' />
                          </div>
                        </motion.div>
                      )}

                      {/* Bulle de message */}
                      <div
                        className={`max-w-2xl ${message.type === 'user' ? 'order-first' : ''}`}
                      >
                        <motion.div
                          whileHover={{ scale: 1.02, y: -2 }}
                          className={`relative p-4 rounded-2xl shadow-lg ${
                            message.type === 'user'
                              ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white ml-auto'
                              : 'bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white'
                          }`}
                        >
                          {/* Petite flèche pour bulle */}
                          <div
                            className={`absolute top-4 ${
                              message.type === 'user'
                                ? 'right-[-8px] border-l-8 border-l-indigo-500 border-y-8 border-y-transparent'
                                : 'left-[-8px] border-r-8 border-r-white dark:border-r-slate-700 border-y-8 border-y-transparent'
                            }`}
                          />

                          <p className='text-sm leading-relaxed whitespace-pre-wrap font-medium'>
                            {message.content}
                          </p>
                        </motion.div>

                        {/* Boutons d'action pour l'assistant */}
                        {message.type === 'assistant' &&
                          message.suggestions && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.3 }}
                              className='flex flex-wrap gap-2 mt-3'
                            >
                              {message.suggestions.map((suggestion, idx) => (
                                <motion.button
                                  key={idx}
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  className='flex items-center gap-1 px-3 py-1.5 text-xs bg-white/80 hover:bg-white dark:bg-slate-700/80 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-full shadow-sm transition-all'
                                >
                                  {suggestion === 'Copier' && (
                                    <Copy className='w-3 h-3' />
                                  )}
                                  {suggestion === 'Modifier' && (
                                    <Edit className='w-3 h-3' />
                                  )}
                                  {suggestion === 'Sauvegarder' && (
                                    <Save className='w-3 h-3' />
                                  )}
                                  {suggestion}
                                </motion.button>
                              ))}
                            </motion.div>
                          )}

                        {/* Timestamp */}
                        <div className='text-xs text-slate-500 dark:text-slate-400 mt-2 px-1'>
                          {message.timestamp.toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>

                      {/* Avatar Utilisateur */}
                      {message.type === 'user' && (
                        <motion.div
                          whileHover={{ scale: 1.1 }}
                          className='flex-shrink-0'
                        >
                          <div className='w-12 h-12 bg-gradient-to-r from-slate-400 to-slate-500 dark:from-slate-600 dark:to-slate-700 rounded-2xl flex items-center justify-center shadow-lg'>
                            <User className='w-6 h-6 text-white' />
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Indicateur de frappe */}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className='flex gap-4'
                  >
                    <div className='w-12 h-12 bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg'>
                      <Bot className='w-6 h-6 text-white' />
                    </div>
                    <div className='bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 shadow-lg p-4 rounded-2xl'>
                      <div className='flex items-center gap-3'>
                        <div className='flex gap-1'>
                          {[0, 1, 2].map(i => (
                            <motion.div
                              key={i}
                              animate={{
                                scale: [1, 1.3, 1],
                                opacity: [0.5, 1, 0.5],
                              }}
                              transition={{
                                duration: 1,
                                repeat: Infinity,
                                delay: i * 0.2,
                              }}
                              className='w-2 h-2 bg-indigo-400 rounded-full'
                            />
                          ))}
                        </div>
                        <span className='text-sm text-slate-600 dark:text-slate-400 font-medium'>
                          {t('pages.ai_assistant.generating', 'L\'assistant réfléchit...')}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Actions rapides redesignées */}
              <div className='bg-slate-50/50 dark:bg-slate-800/50 p-6 border-t border-slate-200/50 dark:border-slate-700/50'>
                <div className='mb-4'>
                  <h3 className='text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2'>
                    <Sparkles className='w-4 h-4 text-yellow-500' />
{t('pages.ai_assistant.quick_actions_title', 'Actions rapides')}
                  </h3>
                  <div className='grid grid-cols-2 lg:grid-cols-4 gap-3'>
                    {quickActions.map(action => {
                      const Icon = action.icon
                      return (
                        <motion.button
                          key={action.id}
                          whileHover={{ scale: 1.05, y: -3 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleQuickAction(action)}
                          className='group relative p-4 rounded-2xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 shadow-sm hover:shadow-lg transition-all duration-300 text-left overflow-hidden'
                        >
                          {/* Effet de hover background */}
                          <div
                            className={`absolute inset-0 ${action.bgColor} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                          />

                          {/* Icône avec effet glow */}
                          <div
                            className={`relative w-10 h-10 ${action.bgColor} rounded-xl flex items-center justify-center text-white mb-3 shadow-lg group-hover:shadow-xl transition-shadow`}
                          >
                            <Icon className='w-5 h-5' />
                          </div>

                          <h4 className='font-semibold text-sm text-slate-900 dark:text-white mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors'>
                            {action.title}
                          </h4>
                          <p className='text-xs text-slate-600 dark:text-slate-400 line-clamp-2'>
                            {action.description}
                          </p>
                        </motion.button>
                      )
                    })}
                  </div>
                </div>

                {/* Zone de saisie modernisée */}
                <div className='relative'>
                  <div className='flex gap-3'>
                    <div className='flex-1 relative'>
                      <Input
                        value={inputMessage}
                        onChange={e => setInputMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder={t('pages.ai_assistant.placeholder', 'Tapez votre message ici... ✨')}
                        className='h-12 pr-20 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent rounded-2xl text-sm shadow-sm'
                        disabled={isLoading}
                      />
                      <div className='absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center gap-2'>
                        <kbd className='px-2 py-1 text-xs bg-slate-100 dark:bg-slate-600 text-slate-600 dark:text-slate-400 rounded border font-mono'>
                          ↵
                        </kbd>
                      </div>
                    </div>
                    <motion.div whileTap={{ scale: 0.95 }}>
                      <Button
                        onClick={handleSendMessage}
                        disabled={!inputMessage.trim() || isLoading}
                        className='h-12 px-6 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-lg rounded-2xl transition-all duration-200 disabled:opacity-50'
                      >
                        <Send className='w-5 h-5' />
                      </Button>
                    </motion.div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Panneau latéral - 1/4 de l'écran */}
          <div className='xl:col-span-1 space-y-6'>
            {/* Statistiques modernisées */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className='bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 dark:border-slate-700/30 p-6'
            >
              <h3 className='text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2'>
                <BarChart3 className='w-5 h-5 text-indigo-500' />
{t('pages.ai_assistant.your_stats', 'Vos statistiques')}
              </h3>

              <div className='space-y-4'>
                {[
                  {
                    label: 'Requêtes ce mois',
                    value: '234',
                    color: 'text-blue-600',
                    bg: 'bg-blue-500',
                    icon: MessageSquare,
                  },
                  {
                    label: 'Contenus générés',
                    value: '187',
                    color: 'text-purple-600',
                    bg: 'bg-purple-500',
                    icon: Wand2,
                  },
                  {
                    label: 'Temps économisé',
                    value: '42h',
                    color: 'text-green-600',
                    bg: 'bg-green-500',
                    icon: Clock,
                  },
                ].map((stat, idx) => {
                  const Icon = stat.icon
                  return (
                    <motion.div
                      key={stat.label}
                      whileHover={{ scale: 1.02 }}
                      className='flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-700/50 border border-slate-200/50 dark:border-slate-600/50'
                    >
                      <div className='flex items-center gap-3'>
                        <div className={`p-2 ${stat.bg} rounded-xl shadow-lg`}>
                          <Icon className='w-4 h-4 text-white' />
                        </div>
                        <div>
                          <p className='text-sm text-slate-600 dark:text-slate-400'>
                            {stat.label}
                          </p>
                          <p className={`text-xl font-bold ${stat.color}`}>
                            {stat.value}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>

            {/* Suggestions du panneau latéral */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className='bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 dark:border-slate-700/30 p-6'
            >
              <h3 className='text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2'>
                <Sparkles className='w-5 h-5 text-yellow-500' />
                Suggestions
              </h3>

              <div className='space-y-3'>
                {quickActions.map((action, idx) => {
                  const Icon = action.icon
                  return (
                    <motion.div
                      key={action.id}
                      whileHover={{ scale: 1.02, x: 4 }}
                      onClick={() => handleQuickAction(action)}
                      className='group p-4 rounded-2xl border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-all duration-200'
                    >
                      <div className='flex items-start gap-3'>
                        <div
                          className={`p-2.5 ${action.bgColor} rounded-xl shadow-md group-hover:shadow-lg transition-shadow`}
                        >
                          <Icon className='w-4 h-4 text-white' />
                        </div>
                        <div className='flex-1 min-w-0'>
                          <h4 className='font-semibold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors'>
                            {action.title}
                          </h4>
                          <p className='text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2'>
                            {action.description}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
