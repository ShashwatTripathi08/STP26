import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import Lenis from 'lenis'

interface SmoothScrollContextValue {
  scrollToTop: (smooth: boolean) => void
  setLocked: (locked: boolean) => void
  lenis: Lenis | null
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null)

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

interface SmoothScrollProviderProps {
  children: ReactNode
}

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps): ReactElement {
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const lockedRef = useRef<boolean>(false)

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    let rafId = 0
    let active = true

    const destroyLenis = (): void => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      if (lenisRef.current) {
        lenisRef.current.destroy()
        lenisRef.current = null
        setLenisInstance(null)
      }
    }

    const startLenis = (): void => {
      destroyLenis()
      if (!active || readReducedMotion()) {
        return
      }
      const instance = new Lenis({
        duration: 1.15,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      })
      lenisRef.current = instance
      setLenisInstance(instance)

      if (lockedRef.current) {
        instance.stop()
        document.documentElement.style.overflow = 'hidden'
      }

      const tick = (time: number): void => {
        if (!active || lenisRef.current !== instance) {
          return
        }
        instance.raf(time)
        rafId = window.requestAnimationFrame(tick)
      }
      rafId = window.requestAnimationFrame(tick)
    }

    startLenis()

    const mediaQuery =
      typeof window.matchMedia === 'function' ? window.matchMedia(REDUCED_MOTION_QUERY) : null
    const handleMotionChange = (): void => {
      startLenis()
    }
    mediaQuery?.addEventListener('change', handleMotionChange)

    return () => {
      active = false
      mediaQuery?.removeEventListener('change', handleMotionChange)
      destroyLenis()
      document.documentElement.style.overflow = ''
    }
  }, [])

  const scrollToTop = useCallback((smooth: boolean): void => {
    const instance = lenisRef.current
    if (instance) {
      instance.scrollTo(0, { immediate: !smooth, force: true })
      return
    }
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
  }, [])

  const setLocked = useCallback((locked: boolean): void => {
    lockedRef.current = locked
    document.documentElement.style.overflow = locked ? 'hidden' : ''
    const instance = lenisRef.current
    if (!instance) {
      return
    }
    if (locked) {
      instance.stop()
    } else {
      instance.start()
    }
  }, [])

  const value = useMemo<SmoothScrollContextValue>(
    () => ({ scrollToTop, setLocked, lenis: lenisInstance }),
    [scrollToTop, setLocked, lenisInstance],
  )

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>
}

export function useSmoothScroll(): SmoothScrollContextValue {
  const context = useContext(SmoothScrollContext)
  if (!context) {
    throw new Error('useSmoothScroll must be used inside SmoothScrollProvider')
  }
  return context
}