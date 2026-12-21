import { useEffect, useState } from 'react'

const POINTER_FINE_QUERY = '(pointer: fine)'

function canMatchMedia(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
}

function readPointerFine(): boolean {
  if (!canMatchMedia()) {
    return false
  }
  return window.matchMedia(POINTER_FINE_QUERY).matches
}

export function usePointerFine(): boolean {
  const [isFine, setIsFine] = useState<boolean>(readPointerFine)

  useEffect(() => {
    if (!canMatchMedia()) {
      return undefined
    }
    const query = window.matchMedia(POINTER_FINE_QUERY)
    const handleChange = (event: MediaQueryListEvent): void => {
      setIsFine(event.matches)
    }
    setIsFine(query.matches)
    query.addEventListener('change', handleChange)
    return () => {
      query.removeEventListener('change', handleChange)
    }
  }, [])

  return isFine
}