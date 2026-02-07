'use client'

import React, { useState } from 'react'
import { useGlobalLocale } from '@/hooks/useGlobalLocale'
import { Button } from '@/components/ui/button'
import { Plus, X } from 'lucide-react'
import { CreatePostPopup } from './create-post-popup'
import { cn } from '@/lib/utils'

interface FloatingCreatePostProps {
  className?: string
  variant?: 'default' | 'minimal'
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
  onPostCreated?: (post: any) => void
}

export function FloatingCreatePost({
  className,
  variant = 'default',
  position = 'bottom-right',
  onPostCreated
}: FloatingCreatePostProps) {
  const { t } = useGlobalLocale()
  const [isOpen, setIsOpen] = useState(false)

  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6',
  }

  const handlePostCreated = (post: any) => {
    onPostCreated?.(post)
    setIsOpen(false)
  }

  if (variant === 'minimal') {
    return (
      <>
        <Button
          onClick={() => setIsOpen(true)}
          size="sm"
          className={cn(
            'fixed z-50 rounded-full shadow-lg hover:shadow-xl transition-all duration-200',
            positionClasses[position],
            className
          )}
        >
          <Plus className="h-4 w-4" />
        </Button>

        <CreatePostPopup
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          onSuccess={handlePostCreated}
        />
      </>
    )
  }

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        size="lg"
        className={cn(
          'fixed z-50 rounded-full shadow-lg hover:shadow-xl transition-all duration-200',
          'bg-blue-600 hover:bg-blue-700 text-white',
          positionClasses[position],
          className
        )}
      >
        <Plus className="h-5 w-5 mr-2" />
        {t('posts.create.quick', 'Nouveau post')}
      </Button>

      <CreatePostPopup
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onSuccess={handlePostCreated}
      />
    </>
  )
}
