'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Check,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface DateTimePickerProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  minDate?: Date
}

const monthNames = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
]

const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

const quickOptions = [
  { label: 'Maintenant', offset: 0 },
  { label: 'Dans 1 heure', offset: 1 * 60 * 60 * 1000 },
  { label: 'Dans 2 heures', offset: 2 * 60 * 60 * 1000 },
  { label: 'Demain 9h', offset: null, custom: true },
  { label: 'Demain 14h', offset: null, custom: true },
  { label: 'Dans une semaine', offset: 7 * 24 * 60 * 60 * 1000 },
]

export function DateTimePicker({
  value,
  onChange,
  placeholder = 'Sélectionner une date et heure...',
  disabled = false,
  className = '',
  minDate = new Date(),
}: DateTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(
    value ? new Date(value) : null
  )
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [timeValue, setTimeValue] = useState('')
  const [activeTab, setActiveTab] = useState<'calendar' | 'time' | 'quick'>(
    'calendar'
  )

  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (value) {
      const date = new Date(value)
      setSelectedDate(date)
      setCurrentMonth(date)
      setTimeValue(
        `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
      )
    }
  }, [value])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const formatDisplayDate = (date: Date | null) => {
    if (!date) return ''
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startDay = (firstDay.getDay() + 6) % 7 // Lundi = 0

    const days = []

    // Jours du mois précédent
    for (let i = startDay - 1; i >= 0; i--) {
      const day = new Date(year, month, -i)
      days.push({ date: day, isCurrentMonth: false, isPast: day < minDate })
    }

    // Jours du mois actuel
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day)
      days.push({
        date,
        isCurrentMonth: true,
        isPast:
          date <
          new Date(
            minDate.getFullYear(),
            minDate.getMonth(),
            minDate.getDate()
          ),
      })
    }

    // Jours du mois suivant
    const remaining = 42 - days.length
    for (let day = 1; day <= remaining; day++) {
      const date = new Date(year, month + 1, day)
      days.push({ date, isCurrentMonth: false, isPast: false })
    }

    return days
  }

  const handleDateSelect = (date: Date) => {
    if (
      date <
      new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate())
    )
      return

    const newDate = new Date(date)
    if (timeValue) {
      const [hours, minutes] = timeValue.split(':').map(Number)
      newDate.setHours(hours, minutes, 0, 0)
    } else {
      newDate.setHours(9, 0, 0, 0) // Heure par défaut
      setTimeValue('09:00')
    }

    setSelectedDate(newDate)
    setActiveTab('time')
  }

  const handleTimeChange = (time: string) => {
    setTimeValue(time)
    if (selectedDate) {
      const [hours, minutes] = time.split(':').map(Number)
      const newDate = new Date(selectedDate)
      newDate.setHours(hours, minutes, 0, 0)
      setSelectedDate(newDate)
    }
  }

  const handleQuickSelect = (option: (typeof quickOptions)[0]) => {
    const now = new Date()
    let newDate: Date

    if (option.custom) {
      const tomorrow = new Date(now)
      tomorrow.setDate(tomorrow.getDate() + 1)

      if (option.label.includes('9h')) {
        tomorrow.setHours(9, 0, 0, 0)
      } else if (option.label.includes('14h')) {
        tomorrow.setHours(14, 0, 0, 0)
      }

      newDate = tomorrow
    } else if (option.offset !== null) {
      newDate = new Date(now.getTime() + option.offset)
    } else {
      return // Skip si offset est null et pas custom
    }

    setSelectedDate(newDate)
    setCurrentMonth(newDate)
    setTimeValue(
      `${newDate.getHours().toString().padStart(2, '0')}:${newDate.getMinutes().toString().padStart(2, '0')}`
    )
    onChange(newDate.toISOString().slice(0, 16))
    setIsOpen(false)
  }

  const handleConfirm = () => {
    if (selectedDate) {
      onChange(selectedDate.toISOString().slice(0, 16))
      setIsOpen(false)
    }
  }

  const handleCancel = () => {
    setIsOpen(false)
    if (value) {
      const date = new Date(value)
      setSelectedDate(date)
      setCurrentMonth(date)
      setTimeValue(
        `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
      )
    }
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev)
      if (direction === 'prev') {
        newMonth.setMonth(newMonth.getMonth() - 1)
      } else {
        newMonth.setMonth(newMonth.getMonth() + 1)
      }
      return newMonth
    })
  }

  const days = getDaysInMonth(currentMonth)

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <div
        className='relative cursor-pointer'
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <Calendar className='absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400' />
        <Input
          ref={inputRef}
          value={selectedDate ? formatDisplayDate(selectedDate) : ''}
          placeholder={placeholder}
          readOnly
          disabled={disabled}
          className='pl-12 h-12 cursor-pointer bg-white'
        />
      </div>

      {isOpen && (
        <Card className='absolute z-50 mt-2 w-96 shadow-2xl border-0'>
          <CardContent className='p-0'>
            {/* Header avec onglets */}
            <div className='flex border-b border-gray-200'>
              {[
                { id: 'calendar', label: 'Calendrier', icon: Calendar },
                { id: 'time', label: 'Heure', icon: Clock },
                { id: 'quick', label: 'Rapide', icon: Check },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as any)}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors',
                    activeTab === id
                      ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                  )}
                >
                  <Icon className='h-4 w-4' />
                  {label}
                </button>
              ))}
            </div>

            <div className='p-4'>
              {activeTab === 'calendar' && (
                <div className='space-y-4'>
                  {/* Navigation du mois */}
                  <div className='flex items-center justify-between'>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => navigateMonth('prev')}
                      className='h-8 w-8 p-0'
                    >
                      <ChevronLeft className='h-4 w-4' />
                    </Button>

                    <h3 className='text-lg font-semibold'>
                      {monthNames[currentMonth.getMonth()]}{' '}
                      {currentMonth.getFullYear()}
                    </h3>

                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => navigateMonth('next')}
                      className='h-8 w-8 p-0'
                    >
                      <ChevronRight className='h-4 w-4' />
                    </Button>
                  </div>

                  {/* Jours de la semaine */}
                  <div className='grid grid-cols-7 gap-1'>
                    {dayNames.map(day => (
                      <div
                        key={day}
                        className='text-center text-xs font-medium text-gray-500 py-2'
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendrier */}
                  <div className='grid grid-cols-7 gap-1'>
                    {days.map(({ date, isCurrentMonth, isPast }, index) => {
                      const isSelected =
                        selectedDate &&
                        date.getDate() === selectedDate.getDate() &&
                        date.getMonth() === selectedDate.getMonth() &&
                        date.getFullYear() === selectedDate.getFullYear()

                      const isToday =
                        date.toDateString() === new Date().toDateString()

                      return (
                        <button
                          key={index}
                          onClick={() => handleDateSelect(date)}
                          disabled={isPast || !isCurrentMonth}
                          className={cn(
                            'h-8 w-8 text-sm rounded-md transition-colors',
                            isCurrentMonth
                              ? isPast
                                ? 'text-gray-300 cursor-not-allowed'
                                : 'text-gray-900 hover:bg-blue-100'
                              : 'text-gray-400',
                            isSelected &&
                              'bg-blue-600 text-white hover:bg-blue-700',
                            isToday &&
                              !isSelected &&
                              'bg-blue-100 text-blue-600 font-medium'
                          )}
                        >
                          {date.getDate()}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'time' && (
                <div className='space-y-4'>
                  <div className='text-center'>
                    <p className='text-sm text-gray-600 mb-4'>
                      {selectedDate
                        ? formatDisplayDate(selectedDate).split(' à')[0]
                        : "Sélectionnez d'abord une date"}
                    </p>

                    {selectedDate && (
                      <div className='space-y-4'>
                        <div>
                          <label className='block text-sm font-medium text-gray-700 mb-2'>
                            Heure de publication
                          </label>
                          <Input
                            type='time'
                            value={timeValue}
                            onChange={e => handleTimeChange(e.target.value)}
                            className='w-full text-center text-lg'
                          />
                        </div>

                        {/* Créneaux horaires prédéfinis */}
                        <div>
                          <p className='text-sm text-gray-600 mb-2'>
                            Créneaux populaires :
                          </p>
                          <div className='grid grid-cols-3 gap-2'>
                            {[
                              '09:00',
                              '12:00',
                              '14:00',
                              '18:00',
                              '20:00',
                              '21:00',
                            ].map(time => (
                              <Button
                                key={time}
                                variant={
                                  timeValue === time ? 'default' : 'outline'
                                }
                                size='sm'
                                onClick={() => handleTimeChange(time)}
                                className='text-xs'
                              >
                                {time}
                              </Button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'quick' && (
                <div className='space-y-2'>
                  <p className='text-sm text-gray-600 mb-3'>
                    Sélections rapides :
                  </p>
                  {quickOptions.map((option, index) => (
                    <Button
                      key={index}
                      variant='ghost'
                      className='w-full justify-start h-auto py-3'
                      onClick={() => handleQuickSelect(option)}
                    >
                      <div className='text-left'>
                        <div className='font-medium'>{option.label}</div>
                        <div className='text-xs text-gray-500'>
                          {(() => {
                            const now = new Date()
                            let targetDate: Date

                            if (option.custom) {
                              const tomorrow = new Date(now)
                              tomorrow.setDate(tomorrow.getDate() + 1)
                              if (option.label.includes('9h')) {
                                tomorrow.setHours(9, 0, 0, 0)
                              } else if (option.label.includes('14h')) {
                                tomorrow.setHours(14, 0, 0, 0)
                              }
                              targetDate = tomorrow
                            } else if (option.offset !== null) {
                              targetDate = new Date(
                                now.getTime() + option.offset
                              )
                            } else {
                              targetDate = now // Fallback
                            }

                            return new Intl.DateTimeFormat('fr-FR', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            }).format(targetDate)
                          })()}
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              )}
            </div>

            {/* Footer avec boutons d'action */}
            <div className='flex items-center justify-between p-4 bg-gray-50 border-t border-gray-200 rounded-b-lg'>
              <Button
                variant='ghost'
                size='sm'
                onClick={handleCancel}
                className='text-gray-600'
              >
                <X className='h-4 w-4 mr-2' />
                Annuler
              </Button>

              <Button
                onClick={handleConfirm}
                disabled={!selectedDate}
                size='sm'
                className='bg-blue-600 hover:bg-blue-700'
              >
                <Check className='h-4 w-4 mr-2' />
                Confirmer
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
