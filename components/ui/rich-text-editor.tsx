'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import {
  Bold,
  Italic,
  Underline,
  Link,
  Image,
  Video,
  List,
  ListOrdered,
  Quote,
  Code,
  Palette,
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash2,
  X,
  Upload,
  Play,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

// Fonction pour nettoyer les caractères bidirectionnels
const removeDirectionalChars = (text: string): string => {
  return text.replace(/[\u202A-\u202E\u2066-\u2069]/g, '')
}

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  onMediaUpload?: (files: FileList, type: 'image' | 'video') => void
  maxVideoCount?: number
  maxImageCount?: number
  placeholder?: string
  className?: string
  disabled?: boolean
  toolbarConfig?: {
    uploadImageEnabled?: boolean
    onUploadImage?: () => void
  }
}

interface MediaItem {
  id: string
  type: 'image' | 'video'
  url: string
  file?: File
  name: string
}

export function RichTextEditor({
  value,
  onChange,
  onMediaUpload,
  maxVideoCount = 1,
  maxImageCount = 10,
  placeholder = 'Commencez à écrire...',
  className = '',
  disabled = false,
  toolbarConfig,
}: RichTextEditorProps) {
  const [content, setContent] = useState(value)
  const [selectedText, setSelectedText] = useState('')
  const [showLinkDialog, setShowLinkDialog] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([])
  const editorRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  // Fonction pour forcer la direction LTR de manière agressive
  const forceLTR = useCallback(() => {
    if (editorRef.current) {
      // Appliquer les styles directement sur l'élément
      editorRef.current.style.setProperty('direction', 'ltr', 'important')
      editorRef.current.style.setProperty('text-align', 'left', 'important')
      editorRef.current.style.setProperty('unicode-bidi', 'normal', 'important')
      editorRef.current.style.setProperty(
        'writing-mode',
        'horizontal-tb',
        'important'
      )
      editorRef.current.style.setProperty(
        'text-orientation',
        'mixed',
        'important'
      )

      // Forcer LTR sur tous les éléments enfants
      const allElements = editorRef.current.querySelectorAll('*')
      allElements.forEach(element => {
        if (element instanceof HTMLElement) {
          element.style.setProperty('direction', 'ltr', 'important')
          element.style.setProperty('unicode-bidi', 'normal', 'important')
          element.style.setProperty('text-align', 'left', 'important')
        }
      })
    }
  }, [])

  useEffect(() => {
    setContent(value)
    if (editorRef.current) {
      // Nettoyer le contenu et s'assurer qu'il est LTR
      const cleanedValue = removeDirectionalChars(value)
      editorRef.current.innerHTML = cleanedValue
      forceLTR()
    }
  }, [value, forceLTR])

  // Effect pour forcer la direction LTR en permanence
  useEffect(() => {
    const interval = setInterval(forceLTR, 25) // Plus fréquent
    return () => clearInterval(interval)
  }, [forceLTR])

  const executeCommand = useCallback(
    (command: string, value?: string) => {
      // Sauvegarder la sélection
      const selection = window.getSelection()
      const range = selection?.getRangeAt(0)

      document.execCommand(command, false, value)

      if (editorRef.current) {
        const newContent = editorRef.current.innerHTML
        setContent(newContent)
        onChange(newContent)
        forceLTR()

        // Restaurer la sélection si possible
        if (selection && range) {
          selection.removeAllRanges()
          selection.addRange(range)
        }
      }
    },
    [onChange, forceLTR]
  )

  const handleTextSelection = useCallback(() => {
    const selection = window.getSelection()
    if (selection) {
      setSelectedText(selection.toString())
    }
  }, [])

  const handleContentChange = useCallback(() => {
    if (editorRef.current) {
      let newContent = editorRef.current.innerHTML
      // Nettoyer les caractères de contrôle bidirectionnels
      newContent = removeDirectionalChars(newContent)
      forceLTR()
      setContent(newContent)
      onChange(newContent)
    }
  }, [onChange, forceLTR])

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      e.preventDefault()
      const text = e.clipboardData.getData('text/plain')
      const cleanText = removeDirectionalChars(text)
      document.execCommand('insertText', false, cleanText)
      setTimeout(forceLTR, 10)
    },
    [forceLTR]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Forcer la direction LTR lors de la frappe
      setTimeout(forceLTR, 5)
    },
    [forceLTR]
  )

  const handleKeyUp = useCallback(
    (e: React.KeyboardEvent) => {
      // Forcer la direction LTR après chaque frappe
      setTimeout(forceLTR, 5)
    },
    [forceLTR]
  )

  const insertLink = useCallback(() => {
    if (linkUrl && selectedText) {
      executeCommand('createLink', linkUrl)
      setShowLinkDialog(false)
      setLinkUrl('')
    }
  }, [linkUrl, selectedText, executeCommand])

  const handleImageUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files
      if (!files) return

      const currentImageCount = mediaItems.filter(
        item => item.type === 'image'
      ).length
      const availableSlots = maxImageCount - currentImageCount
      const filesToProcess = Array.from(files).slice(0, availableSlots)

      filesToProcess.forEach(file => {
        if (file.type.startsWith('image/')) {
          const reader = new FileReader()
          reader.onload = e => {
            const newMediaItem: MediaItem = {
              id: Date.now().toString() + Math.random(),
              type: 'image',
              url: e.target?.result as string,
              file,
              name: file.name,
            }
            setMediaItems(prev => [...prev, newMediaItem])
          }
          reader.readAsDataURL(file)
        }
      })

      if (onMediaUpload && filesToProcess.length > 0) {
        const fileList = new DataTransfer()
        filesToProcess.forEach(file => fileList.items.add(file))
        onMediaUpload(fileList.files, 'image')
      }
    },
    [mediaItems, maxImageCount, onMediaUpload]
  )

  const handleVideoUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files
      if (!files) return

      const currentVideoCount = mediaItems.filter(
        item => item.type === 'video'
      ).length
      if (currentVideoCount >= maxVideoCount) {
        alert(`Vous ne pouvez ajouter que ${maxVideoCount} vidéo(s) maximum.`)
        return
      }

      const file = files[0]
      if (file && file.type.startsWith('video/')) {
        const reader = new FileReader()
        reader.onload = e => {
          const newMediaItem: MediaItem = {
            id: Date.now().toString() + Math.random(),
            type: 'video',
            url: e.target?.result as string,
            file,
            name: file.name,
          }
          setMediaItems(prev => [...prev, newMediaItem])
        }
        reader.readAsDataURL(file)

        if (onMediaUpload) {
          const fileList = new DataTransfer()
          fileList.items.add(file)
          onMediaUpload(fileList.files, 'video')
        }
      }
    },
    [mediaItems, maxVideoCount, onMediaUpload]
  )

  const removeMedia = useCallback((id: string) => {
    setMediaItems(prev => prev.filter(item => item.id !== id))
  }, [])

  const formatButtons = [
    { command: 'bold', icon: Bold, label: 'Gras' },
    { command: 'italic', icon: Italic, label: 'Italique' },
    { command: 'underline', icon: Underline, label: 'Souligné' },
    {
      command: 'insertOrderedList',
      icon: ListOrdered,
      label: 'Liste numérotée',
    },
    { command: 'insertUnorderedList', icon: List, label: 'Liste à puces' },
    {
      command: 'formatBlock',
      icon: Quote,
      label: 'Citation',
      value: 'blockquote',
    },
    { command: 'justifyLeft', icon: AlignLeft, label: 'Aligner à gauche' },
    { command: 'justifyCenter', icon: AlignCenter, label: 'Centrer' },
    { command: 'justifyRight', icon: AlignRight, label: 'Aligner à droite' },
  ]

  const imageCount = mediaItems.filter(item => item.type === 'image').length
  const videoCount = mediaItems.filter(item => item.type === 'video').length

  return (
    <div
      className={cn(
        'border border-gray-200 rounded-lg overflow-hidden bg-white rich-text-editor',
        className
      )}
    >
      {/* Toolbar */}
      <div className='bg-gray-50 border-b border-gray-200'>
        {/* Primary toolbar */}
        <div className='flex items-center gap-1 p-3 overflow-x-auto'>
          {formatButtons.map(({ command, icon: Icon, label, value }) => (
            <Button
              key={command}
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => executeCommand(command, value)}
              className='h-8 w-8 p-0 hover:bg-gray-200 flex-shrink-0'
              title={label}
            >
              <Icon className='h-4 w-4' />
            </Button>
          ))}

          <div className='w-px h-6 bg-gray-300 mx-1 flex-shrink-0' />

          {/* Link button */}
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={() => setShowLinkDialog(true)}
            disabled={!selectedText}
            className='h-8 w-8 p-0 hover:bg-gray-200 flex-shrink-0'
            title='Ajouter un lien'
          >
            <Link className='h-4 w-4' />
          </Button>
        </div>

        {/* Media toolbar - separate row */}
        <div className='flex items-center justify-between gap-3 px-3 pb-3 border-t border-gray-200/50'>
          <div className='flex items-center gap-2'>
            <span className='text-sm text-gray-600 font-medium'>Médias :</span>
          </div>

          <div className='flex items-center gap-2'>
            {/* Image upload */}
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => fileInputRef.current?.click()}
              disabled={imageCount >= maxImageCount}
              className={cn(
                'h-8 px-3 hover:bg-gray-200 text-xs font-medium rounded-md transition-all',
                imageCount >= maxImageCount
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:shadow-sm'
              )}
              title={`Images (${imageCount}/${maxImageCount})`}
            >
              <Image className='h-4 w-4 mr-1.5' />
              Images {imageCount}/{maxImageCount}
            </Button>

            {/* Video upload */}
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => videoInputRef.current?.click()}
              disabled={videoCount >= maxVideoCount}
              className={cn(
                'h-8 px-3 hover:bg-gray-200 text-xs font-medium rounded-md transition-all',
                videoCount >= maxVideoCount
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:shadow-sm'
              )}
              title={`Vidéos (${videoCount}/${maxVideoCount})`}
            >
              <Video className='h-4 w-4 mr-1.5' />
              Vidéo {videoCount}/{maxVideoCount}
            </Button>
          </div>
        </div>
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        dir='ltr'
        onInput={handleContentChange}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onMouseUp={handleTextSelection}
        onFocus={forceLTR}
        onBlur={forceLTR}
        onCompositionStart={forceLTR}
        onCompositionEnd={forceLTR}
        className={cn(
          'min-h-[200px] p-4 focus:outline-none prose prose-sm max-w-none',
          'direction-ltr text-left unicode-bidi-normal'
        )}
        data-placeholder={placeholder}
        style={{
          direction: 'ltr' as const,
          textAlign: 'left' as const,
          unicodeBidi: 'normal' as const,
          writingMode: 'horizontal-tb' as const,
          textOrientation: 'mixed' as const,
        }}
      />

      {/* Media Preview */}
      {mediaItems.length > 0 && (
        <div className='bg-white border-t border-gray-200'>
          <div className='p-4'>
            <div className='flex items-center justify-between mb-3'>
              <h4 className='text-sm font-medium text-gray-700 flex items-center gap-2'>
                <Upload className='h-4 w-4' />
                Médias attachés ({mediaItems.length})
              </h4>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                onClick={() => setMediaItems([])}
                className='text-red-600 hover:text-red-700 hover:bg-red-50 text-xs'
                title='Supprimer tous les médias'
              >
                Tout supprimer
              </Button>
            </div>

            <div className='grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3'>
              {mediaItems.map(item => (
                <div key={item.id} className='relative group'>
                  {item.type === 'image' ? (
                    <div className='relative aspect-square rounded-md overflow-hidden bg-gray-100 border border-gray-200'>
                      <img
                        src={item.url}
                        alt={item.name}
                        className='w-full h-full object-cover'
                      />
                      <div className='absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200' />
                      <Button
                        type='button'
                        variant='ghost'
                        size='sm'
                        onClick={() => removeMedia(item.id)}
                        className='absolute top-1 right-1 h-5 w-5 p-0 bg-red-500 text-white hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity rounded-full'
                        title={`Supprimer ${item.name}`}
                      >
                        <X className='h-3 w-3' />
                      </Button>
                      <div className='absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-1'>
                        <p className='text-xs truncate' title={item.name}>
                          {item.name}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className='relative aspect-video rounded-md overflow-hidden bg-gray-900 border border-gray-200'>
                      <video
                        src={item.url}
                        className='w-full h-full object-cover'
                        controls={false}
                      />
                      <div className='absolute inset-0 flex items-center justify-center bg-black bg-opacity-20 group-hover:bg-opacity-40 transition-all duration-200'>
                        <Play className='h-6 w-6 text-white opacity-80' />
                      </div>
                      <Button
                        type='button'
                        variant='ghost'
                        size='sm'
                        onClick={() => removeMedia(item.id)}
                        className='absolute top-1 right-1 h-5 w-5 p-0 bg-red-500 text-white hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity rounded-full'
                        title={`Supprimer ${item.name}`}
                      >
                        <X className='h-3 w-3' />
                      </Button>
                      <div className='absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-1'>
                        <p className='text-xs truncate' title={item.name}>
                          📹 {item.name}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type='file'
        accept='image/*'
        multiple
        onChange={handleImageUpload}
        className='hidden'
        aria-label='Sélectionner des images'
        title='Sélectionner des images'
      />
      <input
        ref={videoInputRef}
        type='file'
        accept='video/*'
        onChange={handleVideoUpload}
        className='hidden'
        aria-label='Sélectionner une vidéo'
        title='Sélectionner une vidéo'
      />

      {/* Link Dialog */}
      {showLinkDialog && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white rounded-lg p-6 w-full max-w-md mx-4'>
            <h3 className='text-lg font-semibold mb-4'>Ajouter un lien</h3>
            <p className='text-sm text-gray-600 mb-3'>
              Texte sélectionné : "{selectedText}"
            </p>
            <Input
              type='url'
              placeholder='https://example.com'
              value={linkUrl}
              onChange={e => setLinkUrl(e.target.value)}
              className='mb-4'
            />
            <div className='flex gap-2'>
              <Button onClick={insertLink} disabled={!linkUrl}>
                Ajouter
              </Button>
              <Button
                variant='outline'
                onClick={() => setShowLinkDialog(false)}
              >
                Annuler
              </Button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
          direction: ltr !important;
          text-align: left !important;
          unicode-bidi: normal !important;
        }

        [contenteditable] {
          direction: ltr !important;
          text-align: left !important;
          unicode-bidi: normal !important;
          writing-mode: horizontal-tb !important;
          text-orientation: mixed !important;
        }

        [contenteditable] * {
          direction: ltr !important;
          unicode-bidi: normal !important;
          text-align: left !important;
        }

        [contenteditable] p {
          direction: ltr !important;
          text-align: left !important;
          unicode-bidi: normal !important;
        }

        [contenteditable] div {
          direction: ltr !important;
          text-align: left !important;
          unicode-bidi: normal !important;
        }

        [contenteditable] span {
          direction: ltr !important;
          unicode-bidi: normal !important;
        }

        [contenteditable] strong {
          direction: ltr !important;
          unicode-bidi: normal !important;
        }

        [contenteditable] em {
          direction: ltr !important;
          unicode-bidi: normal !important;
        }

        [contenteditable] u {
          direction: ltr !important;
          unicode-bidi: normal !important;
        }

        [contenteditable] blockquote {
          direction: ltr !important;
          text-align: left !important;
          unicode-bidi: normal !important;
        }

        [contenteditable] ul {
          direction: ltr !important;
          text-align: left !important;
          unicode-bidi: normal !important;
        }

        [contenteditable] ol {
          direction: ltr !important;
          text-align: left !important;
          unicode-bidi: normal !important;
        }

        [contenteditable] li {
          direction: ltr !important;
          text-align: left !important;
          unicode-bidi: normal !important;
        }
      `}</style>
    </div>
  )
}
