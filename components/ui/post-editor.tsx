'use client'

import React, { useState, useRef, useCallback, useEffect } from 'react'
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
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash2,
  X,
  Upload,
  Play,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import '@/styles/post-editor.css'

interface PostEditorProps {
  value: string
  onChange: (value: string) => void
  onMediaUpload?: (files: FileList, type: 'image' | 'video') => void
  placeholder?: string
  className?: string
}

export function PostEditor({
  value,
  onChange,
  onMediaUpload,
  placeholder = 'Rédigez votre contenu...',
  className,
}: PostEditorProps) {
  const [showLinkDialog, setShowLinkDialog] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const editorRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  // Initialiser l'éditeur
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = value || ''

      // Force LTR direction
      editorRef.current.setAttribute('dir', 'ltr')
      editorRef.current.style.direction = 'ltr'
      editorRef.current.style.textAlign = 'left'
    }
  }, [])

  // Mettre à jour le contenu lorsque la valeur change
  useEffect(() => {
    if (editorRef.current && value !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = value || ''

      // Forcer la direction LTR pour le conteneur
      editorRef.current.setAttribute('dir', 'ltr')
      editorRef.current.style.direction = 'ltr'
      editorRef.current.style.textAlign = 'left'

      // Forcer la direction LTR pour tous les éléments enfants
      const elements = editorRef.current.querySelectorAll('*')
      elements.forEach(el => {
        const element = el as HTMLElement
        element.style.direction = 'ltr'
        element.style.textAlign = 'left'
        element.setAttribute('dir', 'ltr')
      })
    }
  }, [value])

  // Observer les changements et maintenir la direction LTR
  useEffect(() => {
    const observer = new MutationObserver(() => {
      if (editorRef.current) {
        // Prévenir le changement de direction
        editorRef.current.setAttribute('dir', 'ltr')
        editorRef.current.style.direction = 'ltr'
        editorRef.current.style.textAlign = 'left'

        // Notifier le parent du changement
        const newValue = editorRef.current.innerHTML
        if (newValue !== value) {
          onChange(newValue)
        }
      }
    })

    if (editorRef.current) {
      observer.observe(editorRef.current, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
      })
    }

    return () => observer.disconnect()
  }, [onChange, value])

  const execCommand = useCallback(
    (command: string, value: string = '') => {
      try {
        document.execCommand(command, false, value)
        if (editorRef.current) {
          // Forcer l'attribut dir et les styles après chaque commande
          const elements = editorRef.current.querySelectorAll('*')
          elements.forEach(el => {
            const element = el as HTMLElement
            element.style.direction = 'ltr'
            element.style.textAlign = 'left'
            element.setAttribute('dir', 'ltr')
          })

          onChange(editorRef.current.innerHTML)
          editorRef.current.focus()
        }
      } catch (error) {
        console.error(
          `Erreur lors de l'exécution de la commande ${command}:`,
          error
        )
      }
    },
    [onChange]
  )

  const handleContentChange = () => {
    if (editorRef.current) {
      // Forcer la direction LTR pour tous les éléments
      const elements = editorRef.current.querySelectorAll('*')
      elements.forEach(el => {
        const element = el as HTMLElement
        element.style.direction = 'ltr'
        element.style.textAlign = 'left'
        element.setAttribute('dir', 'ltr')
      })

      onChange(editorRef.current.innerHTML)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Force LTR on new paragraphs
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()

      // Insérer un saut de ligne avec la bonne direction
      document.execCommand('insertHTML', false, '<br><br>')

      // S'assurer que le nouveau paragraphe a la bonne direction
      if (editorRef.current) {
        const selection = window.getSelection()
        if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0)
          const newNode = range.startContainer

          if (newNode.nodeType === Node.TEXT_NODE && newNode.parentElement) {
            newNode.parentElement.style.direction = 'ltr'
            newNode.parentElement.style.textAlign = 'left'
          } else if (newNode.nodeType === Node.ELEMENT_NODE) {
            const element = newNode as HTMLElement
            element.style.direction = 'ltr'
            element.style.textAlign = 'left'
          }
        }

        onChange(editorRef.current.innerHTML)
      }
    }
  }

  const formatText = (format: string, value: string = '') => {
    // Gestion spéciale pour certaines commandes
    if (format === 'formatBlock' && value === '<blockquote>') {
      execCommand('formatBlock', '<blockquote>')
    } else if (format === 'createLink' && value) {
      execCommand('createLink', value)
    } else {
      execCommand(format, value)
    }

    // Forcer le focus sur l'éditeur après la commande
    if (editorRef.current) {
      editorRef.current.focus()
    }
  }

  const insertLink = () => {
    if (linkUrl) {
      execCommand('createLink', linkUrl)
      setLinkUrl('')
      setShowLinkDialog(false)
    }
  }

  const handleImageUpload = () => {
    fileInputRef.current?.click()
  }

  const handleVideoUpload = () => {
    videoInputRef.current?.click()
  }

  const handleFilesSelected = (
    event: React.ChangeEvent<HTMLInputElement>,
    type: 'image' | 'video'
  ) => {
    const files = event.target.files
    if (files && files.length > 0 && onMediaUpload) {
      onMediaUpload(files, type)
    }
    // Reset input
    if (event.target) {
      event.target.value = ''
    }
  }

  return (
    <div className={cn('rounded-md border', className)}>
      <div className='post-editor-toolbar'>
        <Button
          type='button'
          size='sm'
          variant='ghost'
          className='post-editor-toolbar-button'
          onClick={() => formatText('bold')}
        >
          <Bold className='h-4 w-4' />
        </Button>
        <Button
          type='button'
          size='sm'
          variant='ghost'
          className='post-editor-toolbar-button'
          onClick={() => formatText('italic')}
        >
          <Italic className='h-4 w-4' />
        </Button>
        <Button
          type='button'
          size='sm'
          variant='ghost'
          className='post-editor-toolbar-button'
          onClick={() => formatText('underline')}
        >
          <Underline className='h-4 w-4' />
        </Button>
        <div className='post-editor-toolbar-divider' />
        <Button
          type='button'
          size='sm'
          variant='ghost'
          className='post-editor-toolbar-button'
          onClick={() => setShowLinkDialog(true)}
        >
          <Link className='h-4 w-4' />
        </Button>
        <Button
          type='button'
          size='sm'
          variant='ghost'
          className='post-editor-toolbar-button'
          onClick={handleImageUpload}
        >
          <Image className='h-4 w-4' />
        </Button>
        <Button
          type='button'
          size='sm'
          variant='ghost'
          className='post-editor-toolbar-button'
          onClick={handleVideoUpload}
        >
          <Video className='h-4 w-4' />
        </Button>
        <div className='post-editor-toolbar-divider' />
        <div className='post-editor-toolbar-divider' />
        <Button
          type='button'
          size='sm'
          variant='ghost'
          className='post-editor-toolbar-button'
          onClick={() => formatText('insertUnorderedList')}
        >
          <List className='h-4 w-4' />
        </Button>
        <Button
          type='button'
          size='sm'
          variant='ghost'
          className='post-editor-toolbar-button'
          onClick={() => formatText('insertOrderedList')}
        >
          <ListOrdered className='h-4 w-4' />
        </Button>
        <Button
          type='button'
          size='sm'
          variant='ghost'
          className='post-editor-toolbar-button'
          onClick={() => formatText('formatBlock', '<blockquote>')}
        >
          <Quote className='h-4 w-4' />
        </Button>
        <div className='post-editor-toolbar-divider' />
        <div className='post-editor-toolbar-divider' />
        <Button
          type='button'
          size='sm'
          variant='ghost'
          className='post-editor-toolbar-button'
          onClick={() => execCommand('justifyLeft')}
        >
          <AlignLeft className='h-4 w-4' />
        </Button>
        <Button
          type='button'
          size='sm'
          variant='ghost'
          className='post-editor-toolbar-button'
          onClick={() => execCommand('justifyCenter')}
        >
          <AlignCenter className='h-4 w-4' />
        </Button>
        <Button
          type='button'
          size='sm'
          variant='ghost'
          className='post-editor-toolbar-button'
          onClick={() => execCommand('justifyRight')}
        >
          <AlignRight className='h-4 w-4' />
        </Button>
      </div>

      {/* Editor content */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleContentChange}
        onKeyDown={handleKeyDown}
        className='post-editor-content prose max-w-none prose-sm'
        dir='ltr'
        data-placeholder={placeholder}
      />

      {/* Link Dialog */}
      {showLinkDialog && (
        <div className='p-3 border-t flex items-center gap-2'>
          <input
            type='text'
            value={linkUrl}
            onChange={e => setLinkUrl(e.target.value)}
            placeholder='https://exemple.com'
            className='flex-1 border rounded px-2 py-1'
            onKeyPress={e => e.key === 'Enter' && insertLink()}
          />
          <Button type='button' onClick={insertLink} size='sm'>
            Ajouter
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={() => setShowLinkDialog(false)}
          >
            <X className='h-4 w-4' />
          </Button>
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type='file'
        accept='image/*'
        multiple
        className='hidden'
        onChange={e => handleFilesSelected(e, 'image')}
        aria-label='Télécharger des images'
        title='Télécharger des images'
      />

      <input
        ref={videoInputRef}
        type='file'
        accept='video/*'
        className='hidden'
        onChange={e => handleFilesSelected(e, 'video')}
        aria-label='Télécharger des vidéos'
        title='Télécharger des vidéos'
      />
    </div>
  )
}
