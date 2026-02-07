// Composants de gestion des posts
export { CreatePostPopup } from './create-post-popup'
export { PostActions } from './post-actions'
export { FloatingCreatePost } from '../floating-create-post'
export { QuickPostActions } from './quick-post-actions'

// Types et interfaces
export type { CreatePostRequest, PostDto, PostState } from '@/types/posts'

// Hooks
export { usePostsApi } from '@/hooks/usePostsApi'

// Services
export { postsApiService } from '@/lib/posts-api-service'
export { postsErrorHandler } from '@/lib/posts-error-handler'

// Validation
export { PostsValidator } from '@/lib/posts-validation'
