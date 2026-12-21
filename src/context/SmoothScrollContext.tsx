import { useCallback } from 'react'

interface SmoothScrollActions {
  scrollToTop: (smooth: boolean) => void
}

export function useSmoothScroll(): SmoothScrollActions {
  const scrollToTop = useCallback((smooth: boolean): void => {
    if (smooth) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    window.scrollTo(0, 0)
  }, [])

  return { scrollToTop }
}