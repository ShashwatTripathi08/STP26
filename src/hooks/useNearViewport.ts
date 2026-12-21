import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

export interface NearViewport<T extends Element> {
  ref: RefObject<T>
  near: boolean
}

export function useNearViewport<T extends Element>(
  rootMargin: string = '240px',
  once: boolean = false,
): NearViewport<T> {
  const ref = useRef<T>(null)
  const [near, setNear] = useState<boolean>(false)

  useEffect(() => {
    const node = ref.current
    if (!node) {
      return undefined
    }
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]
        if (!entry) {
          return
        }
        if (entry.isIntersecting) {
          setNear(true)
          if (once) {
            observer.disconnect()
          }
        } else if (!once) {
          setNear(false)
        }
      },
      { rootMargin },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
    }
  }, [rootMargin, once])

  return { ref, near }
}