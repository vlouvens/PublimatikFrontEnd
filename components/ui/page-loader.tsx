import React from 'react'

export const PageLoader: React.FC = () => (
  <div className='flex items-center justify-center w-full h-full min-h-[300px]'>
    <div className='animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500 dark:border-blue-400 border-gray-200 dark:border-gray-700' />
  </div>
)
