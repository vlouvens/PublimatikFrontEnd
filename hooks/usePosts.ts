import { useState, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { Post, CreatePostData, UpdatePostData } from '@/types'

interface UsePostsOptions {
  page?: number
  limit?: number
  status?: string
  platform?: string
}

export function usePosts(options: UsePostsOptions = {}) {
  const queryClient = useQueryClient()
  const { page = 1, limit = 10, status, platform } = options

  // Fetch posts
  const {
    data: postsData,
    isLoading,
    error,
    refetch,
  } = useQuery(['posts', { page, limit, status, platform }], async () => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(status && { status }),
      ...(platform && { platform }),
    })

    const response = await fetch(`/api/posts?${params}`)

    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des posts')
    }

    const data = await response.json()

    // Parse JSON strings for platforms and tags
    const postsWithParsedData =
      data.posts?.map((post: any) => ({
        ...post,
        platforms: post.platforms ? JSON.parse(post.platforms) : [],
        tags: post.tags ? JSON.parse(post.tags) : [],
        scheduledAt: post.scheduledAt ? new Date(post.scheduledAt) : null,
        publishedAt: post.publishedAt ? new Date(post.publishedAt) : null,
        createdAt: new Date(post.createdAt),
        updatedAt: new Date(post.updatedAt),
      })) || []

    return {
      ...data,
      posts: postsWithParsedData,
    }
  })

  // Create post mutation
  const createPostMutation = useMutation(
    async (postData: CreatePostData) => {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...postData,
          platforms: JSON.stringify(postData.platforms),
          tags: JSON.stringify(postData.tags),
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erreur lors de la création du post')
      }

      return response.json()
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['posts'])
        queryClient.invalidateQueries(['dashboard-stats'])
      },
    }
  )

  // Update post mutation
  const updatePostMutation = useMutation(
    async (postData: UpdatePostData) => {
      const { id, ...updateData } = postData

      const response = await fetch(`/api/posts/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...updateData,
          ...(updateData.platforms && {
            platforms: JSON.stringify(updateData.platforms),
          }),
          ...(updateData.tags && { tags: JSON.stringify(updateData.tags) }),
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erreur lors de la mise à jour du post')
      }

      return response.json()
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['posts'])
        queryClient.invalidateQueries(['dashboard-stats'])
      },
    }
  )

  // Delete post mutation
  const deletePostMutation = useMutation(
    async (postId: string) => {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erreur lors de la suppression du post')
      }

      return response.json()
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['posts'])
        queryClient.invalidateQueries(['dashboard-stats'])
      },
    }
  )

  const createPost = useCallback(
    (postData: CreatePostData) => createPostMutation.mutate(postData),
    [createPostMutation]
  )

  const updatePost = useCallback(
    (postData: UpdatePostData) => updatePostMutation.mutate(postData),
    [updatePostMutation]
  )

  const deletePost = useCallback(
    (postId: string) => deletePostMutation.mutate(postId),
    [deletePostMutation]
  )

  return {
    // Data
    posts: postsData?.posts || [],
    totalPosts: postsData?.total || 0,
    totalPages: postsData?.totalPages || 0,
    currentPage: postsData?.page || 1,

    // Loading states
    isLoading,
    isCreating: createPostMutation.isLoading,
    isUpdating: updatePostMutation.isLoading,
    isDeleting: deletePostMutation.isLoading,

    // Error states
    error: error as Error,
    createError: createPostMutation.error as Error,
    updateError: updatePostMutation.error as Error,
    deleteError: deletePostMutation.error as Error,

    // Actions
    createPost,
    updatePost,
    deletePost,
    refetch,
  }
}

export function useDashboardStats() {
  return useQuery(['dashboard-stats'], async () => {
    const response = await fetch('/api/dashboard/stats')

    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des statistiques')
    }

    return response.json()
  })
}
