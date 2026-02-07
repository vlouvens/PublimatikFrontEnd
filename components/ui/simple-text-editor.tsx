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

interface SimpleTextEditorProps {
  value: string
  onChange: (value: string) => void
  onMediaUpload?: (files: FileList, type: 'image' | 'video') => void
  maxVideoCount?: number
  maxImageCount?: number
  placeholder?: string
  className?: string
  disabled?: boolean
  // Props pour la gestion des médias depuis le parent
  mediaItems?: MediaItem[]
  onRemoveMedia?: (id: string) => void
  onClearMedia?: () => void
}

interface MediaItem {
  id: string
  type: 'image' | 'video'
  url: string
  file?: File
  name: string
}

export function SimpleTextEditor({
  value,
  onChange,
  onMediaUpload,
  maxVideoCount = 1,
  maxImageCount = 10,
  placeholder = 'Commencez à écrire...',
  className = '',
  disabled = false,
  mediaItems: propMediaItems, // Renommer pour éviter la confusion avec l'état local
  onRemoveMedia,
  onClearMedia,
}: SimpleTextEditorProps) {
  const [content, setContent] = useState(value)
  const [selectedText, setSelectedText] = useState('')
  const [showLinkDialog, setShowLinkDialog] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([])
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setContent(value)
  }, [value])

  // Utiliser les médias du parent si fournis, sinon utiliser l'état local
  const currentMediaItems = propMediaItems || mediaItems
  const setCurrentMediaItems = propMediaItems ? () => {} : setMediaItems

  const executeCommand = useCallback(
    (command: string) => {
      if (!textareaRef.current) return

      const textarea = textareaRef.current
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const selectedText = textarea.value.substring(start, end)
      const beforeText = textarea.value.substring(0, start)
      const afterText = textarea.value.substring(end)

      let newText = ''
      let newCursorPos = start

      switch (command) {
        case 'bold':
          newText = beforeText + `**${selectedText}**` + afterText
          newCursorPos = start + selectedText.length + 4
          break
        case 'italic':
          newText = beforeText + `*${selectedText}*` + afterText
          newCursorPos = start + selectedText.length + 2
          break
        case 'underline':
          newText = beforeText + `__${selectedText}__` + afterText
          newCursorPos = start + selectedText.length + 4
          break
        case 'insertOrderedList':
          newText = beforeText + `1. ${selectedText}` + afterText
          newCursorPos = start + selectedText.length + 3
          break
        case 'insertUnorderedList':
          newText = beforeText + `- ${selectedText}` + afterText
          newCursorPos = start + selectedText.length + 2
          break
        case 'formatBlock':
          newText = beforeText + `> ${selectedText}` + afterText
          newCursorPos = start + selectedText.length + 2
          break
        case 'justifyLeft':
          newText = beforeText + selectedText + afterText
          newCursorPos = end
          break
        case 'justifyCenter':
          newText = beforeText + `<center>${selectedText}</center>` + afterText
          newCursorPos = start + selectedText.length + 17
          break
        case 'justifyRight':
          newText = beforeText + `<right>${selectedText}</right>` + afterText
          newCursorPos = start + selectedText.length + 16
          break
        default:
          return
      }

      textarea.value = newText
      textarea.setSelectionRange(newCursorPos, newCursorPos)
      setContent(newText)
      onChange(newText)
      textarea.focus()
    },
    [onChange]
  )

  const handleTextSelection = useCallback(() => {
    if (textareaRef.current) {
      const start = textareaRef.current.selectionStart
      const end = textareaRef.current.selectionEnd
      setSelectedText(textareaRef.current.value.substring(start, end))
    }
  }, [])

  const handleContentChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newContent = e.target.value
      setContent(newContent)
      onChange(newContent)
    },
    [onChange]
  )

  const insertLink = useCallback(() => {
    if (linkUrl && selectedText && textareaRef.current) {
      const textarea = textareaRef.current
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const beforeText = textarea.value.substring(0, start)
      const afterText = textarea.value.substring(end)

      const newText = beforeText + `[${selectedText}](${linkUrl})` + afterText
      textarea.value = newText
      setContent(newText)
      onChange(newText)

      setShowLinkDialog(false)
      setLinkUrl('')
      textarea.focus()
    }
  }, [linkUrl, selectedText, onChange])

  const handleImageUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files
      if (!files) return

      const currentImageCount = currentMediaItems.filter(
        item => item.type === 'image'
      ).length

      // Vérifier si on peut encore ajouter des images
      if (currentImageCount >= maxImageCount) {
        alert(
          `Limite d'images atteinte ! Vous ne pouvez ajouter que ${maxImageCount} image(s) maximum.`
        )
        // Réinitialiser l'input pour permettre de sélectionner les mêmes fichiers
        event.target.value = ''
        return
      }

      const availableSlots = maxImageCount - currentImageCount
      const filesToProcess = Array.from(files).slice(0, availableSlots)

      if (filesToProcess.length === 0) {
        alert(
          `Limite d'images atteinte ! Vous ne pouvez ajouter que ${maxImageCount} image(s) maximum.`
        )
        event.target.value = ''
        return
      }

      // Afficher un message si certains fichiers ne peuvent pas être ajoutés
      if (files.length > availableSlots) {
        alert(
          `${files.length - availableSlots} image(s) n'ont pas pu être ajoutées car la limite de ${maxImageCount} images est atteinte.`
        )
      }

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
            setCurrentMediaItems(prev => [...prev, newMediaItem])
          }
          reader.readAsDataURL(file)
        } else {
          alert(`Le fichier "${file.name}" n'est pas une image valide.`)
        }
      })

      if (onMediaUpload && filesToProcess.length > 0) {
        const fileList = new DataTransfer()
        filesToProcess.forEach(file => fileList.items.add(file))
        onMediaUpload(fileList.files, 'image')
      }

      // Réinitialiser l'input
      event.target.value = ''
    },
    [currentMediaItems, maxImageCount, onMediaUpload, setCurrentMediaItems]
  )

  const handleVideoUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files
      if (!files) return

      const currentVideoCount = currentMediaItems.filter(
        item => item.type === 'video'
      ).length

      // Vérifier si on peut encore ajouter des vidéos
      if (currentVideoCount >= maxVideoCount) {
        alert(
          `Limite de vidéos atteinte ! Vous ne pouvez ajouter que ${maxVideoCount} vidéo(s) maximum.`
        )
        event.target.value = ''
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
          setCurrentMediaItems(prev => [...prev, newMediaItem])
        }
        reader.readAsDataURL(file)

        if (onMediaUpload) {
          const fileList = new DataTransfer()
          fileList.items.add(file)
          onMediaUpload(fileList.files, 'video')
        }
      } else {
        alert(`Le fichier "${file?.name}" n'est pas une vidéo valide.`)
      }

      // Réinitialiser l'input
      event.target.value = ''
    },
    [currentMediaItems, maxVideoCount, onMediaUpload, setCurrentMediaItems]
  )

  const removeMedia = useCallback(
    (id: string) => {
      setCurrentMediaItems(prev => prev.filter(item => item.id !== id))
      onRemoveMedia?.(id)
    },
    [setCurrentMediaItems, onRemoveMedia]
  )

  const clearMedia = useCallback(() => {
    setCurrentMediaItems([])
    onClearMedia?.()
  }, [setCurrentMediaItems, onClearMedia])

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
    { command: 'formatBlock', icon: Quote, label: 'Citation' },
    { command: 'justifyLeft', icon: AlignLeft, label: 'Aligner à gauche' },
    { command: 'justifyCenter', icon: AlignCenter, label: 'Centrer' },
    { command: 'justifyRight', icon: AlignRight, label: 'Aligner à droite' },
  ]

  const imageCount = currentMediaItems.filter(
    item => item.type === 'image'
  ).length
  const videoCount = currentMediaItems.filter(
    item => item.type === 'video'
  ).length

  return (
    <div
      className={cn(
        'border border-gray-200 rounded-lg overflow-hidden bg-white',
        className
      )}
    >
      {/* Toolbar */}
      <div className='bg-gray-50 border-b border-gray-200'>
        {/* Primary toolbar */}
        <div className='flex items-center gap-1 p-3 overflow-x-auto'>
          {formatButtons.map(({ command, icon: Icon, label }) => (
            <Button
              key={command}
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => executeCommand(command)}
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
                'h-8 px-3 text-xs font-medium rounded-md transition-all',
                imageCount >= maxImageCount
                  ? 'opacity-50 cursor-not-allowed bg-red-50 text-red-600 border border-red-200'
                  : 'hover:bg-gray-200 hover:shadow-sm'
              )}
              title={
                imageCount >= maxImageCount
                  ? `Limite d'images atteinte (${maxImageCount}/${maxImageCount})`
                  : `Images (${imageCount}/${maxImageCount})`
              }
            >
              <Image
                className={cn(
                  'h-4 w-4 mr-1.5',
                  imageCount >= maxImageCount ? 'text-red-500' : 'text-gray-600'
                )}
              />
              <span
                className={cn(
                  imageCount >= maxImageCount ? 'text-red-600' : 'text-gray-700'
                )}
              >
                Images {imageCount}/{maxImageCount}
              </span>
              {imageCount >= maxImageCount && (
                <span className='ml-1 text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full'>
                  LIMITE
                </span>
              )}
            </Button>

            {/* Video upload */}
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => videoInputRef.current?.click()}
              disabled={videoCount >= maxVideoCount}
              className={cn(
                'h-8 px-3 text-xs font-medium rounded-md transition-all',
                videoCount >= maxVideoCount
                  ? 'opacity-50 cursor-not-allowed bg-red-50 text-red-600 border border-red-200'
                  : 'hover:bg-gray-200 hover:shadow-sm'
              )}
              title={
                videoCount >= maxVideoCount
                  ? `Limite de vidéos atteinte (${maxVideoCount}/${maxVideoCount})`
                  : `Vidéos (${videoCount}/${maxVideoCount})`
              }
            >
              <Video
                className={cn(
                  'h-4 w-4 mr-1.5',
                  videoCount >= maxVideoCount ? 'text-red-500' : 'text-gray-600'
                )}
              />
              <span
                className={cn(
                  videoCount >= maxVideoCount ? 'text-red-600' : 'text-gray-700'
                )}
              >
                Vidéo {videoCount}/{maxVideoCount}
              </span>
              {videoCount >= maxVideoCount && (
                <span className='ml-1 text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full'>
                  LIMITE
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Editor */}
      <textarea
        ref={textareaRef}
        value={content}
        onChange={handleContentChange}
        onSelect={handleTextSelection}
        onMouseUp={handleTextSelection}
        onKeyUp={handleTextSelection}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          'min-h-[200px] w-full p-4 focus:outline-none resize-none',
          'font-mono text-sm leading-relaxed'
        )}
        style={{
          direction: 'ltr',
          textAlign: 'left',
          unicodeBidi: 'normal',
          writingMode: 'horizontal-tb',
          textOrientation: 'mixed',
        }}
      />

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
    </div>
  )
}
