import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { HTMLAttributes, ReactElement, ReactNode } from 'react'

type HoverProps = (key: string, strength?: number) => HTMLAttributes<HTMLElement>

interface BackgroundReactContextValue {
  hoverProps: HoverProps
  energy: number
}

const BackgroundReactContext = createContext<BackgroundReactContextValue | null>(null)

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const POSITION_LERP = 0.14
const ENERGY_LERP = 0.12
const ENERGY_DECAY = 0.92
const IDLE_THRESHOLD = 0.0025
const POSITION_EPSILON = 0.25
const STATE_QUANT_STEP = 0.05

interface BackgroundReactProviderProps {
  children: ReactNode
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function BackgroundReactProvider({ children }: BackgroundReactProviderProps): ReactElement {
  const [energy, setEnergy] = useState<number>(0)
  const hoverMapRef = useRef<Map<string, number>>(new Map())
  const wakeRef = useRef<() => void>(() => undefined)

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const root = document.documentElement
    const mediaQuery =
      typeof window.matchMedia === 'function' ? window.matchMedia(REDUCED_MOTION_QUERY) : null

    let targetX = window.innerWidth * 0.5
    let targetY = window.innerHeight * 0.5
    let currentX = targetX
    let currentY = targetY
    let currentEnergy = 0
    let impulseEnergy = 0
    let lastQuantized = 0
    let rafId = 0
    let running = false
    let destroyed = false

    const applyVars = (): void => {
      root.style.setProperty('--pointer-x', currentX.toFixed(1) + 'px')
      root.style.setProperty('--pointer-y', currentY.toFixed(1) + 'px')
      root.style.setProperty('--pointer-energy', currentEnergy.toFixed(3))
    }

    const maxHoverStrength = (): number => {
      let peak = 0
      hoverMapRef.current.forEach((value) => {
        if (value > peak) {
          peak = value
        }
      })
      return clamp(peak, 0, 1)
    }

    const stopLoop = (): void => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      running = false
    }

    const step = (): void => {
      if (destroyed || document.hidden) {
        stopLoop()
        return
      }

      if (mediaQuery?.matches) {
        currentEnergy = 0
        impulseEnergy = 0
        applyVars()
        if (lastQuantized !== 0) {
          lastQuantized = 0
          setEnergy(0)
        }
        stopLoop()
        return
      }

      const hoverTarget = maxHoverStrength()
      const desiredEnergy = clamp(Math.max(hoverTarget, impulseEnergy), 0, 1)

      currentX += (targetX - currentX) * POSITION_LERP
      currentY += (targetY - currentY) * POSITION_LERP
      currentEnergy += (desiredEnergy - currentEnergy) * ENERGY_LERP
      impulseEnergy *= ENERGY_DECAY

      if (impulseEnergy < IDLE_THRESHOLD) {
        impulseEnergy = 0
      }
      if (currentEnergy < IDLE_THRESHOLD && hoverTarget === 0 && impulseEnergy === 0) {
        currentEnergy = 0
      }

      applyVars()

      const quantized =
        currentEnergy === 0 ? 0 : Math.round(currentEnergy / STATE_QUANT_STEP) * STATE_QUANT_STEP
      if (quantized !== lastQuantized) {
        lastQuantized = quantized
        setEnergy(quantized)
      }

      const moving =
        Math.abs(targetX - currentX) > POSITION_EPSILON ||
        Math.abs(targetY - currentY) > POSITION_EPSILON
      const energetic = currentEnergy > 0 || hoverTarget > 0 || impulseEnergy > 0

      if (!moving && !energetic) {
        currentX = targetX
        currentY = targetY
        applyVars()
        stopLoop()
        return
      }

      rafId = window.requestAnimationFrame(step)
    }

    const ensureRunning = (): void => {
      if (destroyed || running || document.hidden || mediaQuery?.matches) {
        return
      }
      running = true
      rafId = window.requestAnimationFrame(step)
    }

    wakeRef.current = ensureRunning

    const handlePointerMove = (event: PointerEvent): void => {
      targetX = event.clientX
      targetY = event.clientY
      impulseEnergy = Math.max(impulseEnergy, event.pointerType === 'touch' ? 0.3 : 0.24)
      ensureRunning()
    }

    const handleTouchMove = (event: TouchEvent): void => {
      const touch = event.touches[0]
      if (!touch) {
        return
      }
      targetX = touch.clientX
      targetY = touch.clientY
      impulseEnergy = Math.max(impulseEnergy, 0.32)
      ensureRunning()
    }

    const handleVisibilityChange = (): void => {
      if (document.hidden) {
        stopLoop()
        return
      }
      ensureRunning()
    }

    const handleMotionChange = (): void => {
      if (mediaQuery?.matches) {
        currentEnergy = 0
        impulseEnergy = 0
        applyVars()
        if (lastQuantized !== 0) {
          lastQuantized = 0
          setEnergy(0)
        }
        stopLoop()
        return
      }
      ensureRunning()
    }

    applyVars()

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('touchstart', handleTouchMove, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)
    mediaQuery?.addEventListener('change', handleMotionChange)

    return () => {
      destroyed = true
      wakeRef.current = () => undefined
      stopLoop()
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('touchstart', handleTouchMove)
      window.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      mediaQuery?.removeEventListener('change', handleMotionChange)
      root.style.setProperty('--pointer-energy', '0')
    }
  }, [])

  const hoverProps = useCallback<HoverProps>(
    (key: string, strength = 0.5): HTMLAttributes<HTMLElement> => {
      const clampedStrength = clamp(strength, 0, 1)
      const activate = (): void => {
        hoverMapRef.current.set(key, clampedStrength)
        wakeRef.current()
      }
      const deactivate = (): void => {
        hoverMapRef.current.delete(key)
        wakeRef.current()
      }
      return {
        onPointerEnter: activate,
        onPointerLeave: deactivate,
        onFocus: activate,
        onBlur: deactivate,
      }
    },
    [],
  )

  const value = useMemo<BackgroundReactContextValue>(
    () => ({ hoverProps, energy }),
    [hoverProps, energy],
  )

  return <BackgroundReactContext.Provider value={value}>{children}</BackgroundReactContext.Provider>
}

export function useBackgroundReact(): BackgroundReactContextValue {
  const context = useContext(BackgroundReactContext)
  if (!context) {
    throw new Error('useBackgroundReact must be used inside BackgroundReactProvider')
  }
  return context
}