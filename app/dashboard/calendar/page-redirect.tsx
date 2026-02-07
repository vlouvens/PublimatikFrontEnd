'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

export default function CalendarPage() {
  const router = useRouter()

  return (
    <div className='container mx-auto p-6'>
      <div className='flex flex-col items-center justify-center min-h-[400px]'>
        <div className='text-center mb-6'>
          <h1 className='text-3xl font-bold mb-2'>Calendrier de Publication</h1>
          <p className='text-gray-500 mb-8'>
            Découvrez notre nouveau calendrier interactif avec fonctionnalité de
            glisser-déposer
          </p>

          <Button
            size='lg'
            onClick={() => router.push('/dashboard/calendar/with-drag-drop')}
          >
            Accéder au calendrier interactif
          </Button>
        </div>
      </div>
    </div>
  )
}
