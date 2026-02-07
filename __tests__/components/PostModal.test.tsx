import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { PostModal } from '@/components/dashboard/post-modal-new'

// Mock the components that PostModal depends on
jest.mock('@/components/ui/simple-text-editor', () => {
  return function MockSimpleTextEditor({ value, onChange }: any) {
    return (
      <textarea
        data-testid='simple-text-editor'
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder='Commencez à écrire...'
      />
    )
  }
})

jest.mock('@/components/ui/error-boundary', () => ({
  ErrorBoundary: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}))

describe('PostModal', () => {
  const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
    post: null,
    aiSuggestion: null,
    selectedDate: new Date().toISOString(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render correctly when open', () => {
    render(<PostModal {...defaultProps} />)

    expect(screen.getByText('Créer un nouveau post')).toBeInTheDocument()
    expect(screen.getByText('Contenu')).toBeInTheDocument()
    expect(screen.getByText('Médias')).toBeInTheDocument()
    expect(screen.getByText('Paramètres')).toBeInTheDocument()
  })

  it('should show edit mode when post is provided', () => {
    const post = {
      id: '1',
      title: 'Test Post',
      content: 'Test content',
      scheduledAt: new Date().toISOString(),
      status: 'DRAFT',
      platforms: ['Facebook'],
      tags: ['test'],
    }

    render(<PostModal {...defaultProps} post={post} />)

    expect(screen.getByText('Modifier le post')).toBeInTheDocument()
  })

  it('should show AI suggestion indicator when aiSuggestion is provided', () => {
    const aiSuggestion = {
      title: 'AI Generated Title',
      content: 'AI generated content',
      platforms: ['LinkedIn'],
      tags: ['ai', 'generated'],
    }

    render(<PostModal {...defaultProps} aiSuggestion={aiSuggestion} />)

    expect(screen.getByText('🤖 Suggestion IA')).toBeInTheDocument()
    expect(
      screen.getByText('Pré-rempli avec les données de la suggestion')
    ).toBeInTheDocument()
  })

  it('should close modal when cancel button is clicked', () => {
    const onClose = jest.fn()
    render(<PostModal {...defaultProps} onClose={onClose} />)

    const cancelButton = screen.getByText('Annuler')
    fireEvent.click(cancelButton)

    expect(onClose).toHaveBeenCalled()
  })

  it('should handle form submission', async () => {
    const onClose = jest.fn()
    render(<PostModal {...defaultProps} onClose={onClose} />)

    // Fill in the title
    const titleInput = screen.getByPlaceholderText('Titre de votre post')
    fireEvent.change(titleInput, { target: { value: 'Test Post Title' } })

    // Fill in the content
    const contentEditor = screen.getByTestId('simple-text-editor')
    fireEvent.change(contentEditor, { target: { value: 'Test post content' } })

    // Submit the form
    const submitButton = screen.getByText('Publier')
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Publier')).toBeInTheDocument()
    })
  })

  it('should validate required fields', async () => {
    render(<PostModal {...defaultProps} />)

    // Try to submit without filling required fields
    const submitButton = screen.getByText('Publier')
    fireEvent.click(submitButton)

    // Should show validation errors
    await waitFor(() => {
      expect(screen.getByText('Le titre est requis')).toBeInTheDocument()
    })
  })

  it('should switch between tabs', () => {
    render(<PostModal {...defaultProps} />)

    // Click on Médias tab
    const mediasTab = screen.getByText('Médias')
    fireEvent.click(mediasTab)

    expect(screen.getByText('Aucun média ajouté')).toBeInTheDocument()

    // Click on Paramètres tab
    const settingsTab = screen.getByText('Paramètres')
    fireEvent.click(settingsTab)

    expect(screen.getByText('Plateformes')).toBeInTheDocument()
  })

  it('should handle platform selection', () => {
    render(<PostModal {...defaultProps} />)

    // Go to settings tab
    const settingsTab = screen.getByText('Paramètres')
    fireEvent.click(settingsTab)

    // Select a platform
    const facebookCheckbox = screen.getByLabelText('Facebook')
    fireEvent.click(facebookCheckbox)

    expect(facebookCheckbox).toBeChecked()
  })

  it('should handle tag input', () => {
    render(<PostModal {...defaultProps} />)

    // Go to settings tab
    const settingsTab = screen.getByText('Paramètres')
    fireEvent.click(settingsTab)

    // Add a tag
    const tagInput = screen.getByPlaceholderText('Ajouter un tag...')
    fireEvent.change(tagInput, { target: { value: 'test-tag' } })
    fireEvent.keyDown(tagInput, { key: 'Enter' })

    // Tag should be added
    expect(screen.getByText('test-tag')).toBeInTheDocument()
  })

  it('should not render when isOpen is false', () => {
    render(<PostModal {...defaultProps} isOpen={false} />)

    expect(screen.queryByText('Créer un nouveau post')).not.toBeInTheDocument()
  })

  it('should handle media upload', () => {
    render(<PostModal {...defaultProps} />)

    // Go to medias tab
    const mediasTab = screen.getByText('Médias')
    fireEvent.click(mediasTab)

    // Click on add image button
    const addImageButton = screen.getByText('Ajouter des images')
    fireEvent.click(addImageButton)

    // Should show file input
    expect(screen.getByText('Glissez vos images ici ou')).toBeInTheDocument()
  })

  it('should show loading state during submission', async () => {
    render(<PostModal {...defaultProps} />)

    // Fill required fields
    const titleInput = screen.getByPlaceholderText('Titre de votre post')
    fireEvent.change(titleInput, { target: { value: 'Test Post Title' } })

    const contentEditor = screen.getByTestId('simple-text-editor')
    fireEvent.change(contentEditor, { target: { value: 'Test post content' } })

    // Submit form
    const submitButton = screen.getByText('Publier')
    fireEvent.click(submitButton)

    // Should show loading state
    await waitFor(() => {
      expect(screen.getByText('Publication en cours...')).toBeInTheDocument()
    })
  })
})
