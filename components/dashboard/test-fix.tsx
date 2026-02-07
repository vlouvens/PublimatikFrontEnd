'use client'

import { useState, useEffect } from 'react'

export function TestComponent() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    console.log('Count changed to', count)
  }, [count])

  return <div>Test</div>
}
