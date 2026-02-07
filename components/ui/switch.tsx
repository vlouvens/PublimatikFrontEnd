'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface SwitchProps extends React.InputHTMLAttributes<HTMLInputElement> {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
}

const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  ({ className, checked, onCheckedChange, onChange, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onCheckedChange?.(e.target.checked)
      onChange?.(e)
    }

    return (
      <label className='relative inline-flex items-center cursor-pointer'>
        <input
          type='checkbox'
          ref={ref}
          className='sr-only'
          checked={checked}
          onChange={handleChange}
          {...props}
        />
        <div
          className={cn(
            'w-11 h-6 bg-gray-200 rounded-full peer transition-colors duration-200 ease-in-out',
            checked ? 'bg-blue-600' : 'bg-gray-200',
            className
          )}
        >
          <div
            className={cn(
              'absolute top-0.5 left-0.5 bg-white border border-gray-300 rounded-full h-5 w-5 transition-transform duration-200 ease-in-out',
              checked
                ? 'transform translate-x-5 border-blue-600'
                : 'border-gray-300'
            )}
          />
        </div>
      </label>
    )
  }
)
Switch.displayName = 'Switch'

export { Switch }
