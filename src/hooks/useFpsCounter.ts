import { useEffect, useState } from 'react'

const SAMPLE_WINDOW_MS = 500

export function useFpsCounter(enabled: boolean = true): number {
  const [fps, setFps] = useState<number>(0)

  useEffect(() => {
    if (!enabled) {
      setFps(0)
      return undefined
    }

    let frameId = 0
    let frames = 0
    let windowStart = performance.now()
    let running = false

    const tick = (now: number): void => {
      frames += 1
      const elapsed = now - windowStart
      if (elapsed >= SAMPLE_WINDOW_MS) {
        setFps(Math.round((frames * 1000) / elapsed))
        frames = 0
        windowStart = now
      }
      frameId = window.requestAnimationFrame(tick)
    }

    const start = (): void => {
      if (running) {
        return
      }
      running = true
      frames = 0
      windowStart = performance.now()
      frameId = window.requestAnimationFrame(tick)
    }

    const stop = (): void => {
      running = false
      window.cancelAnimationFrame(frameId)
    }

    const handleVisibility = (): void => {
      if (document.hidden) {
        stop()
      } else {
        start()
      }
    }

    if (!document.hidden) {
      start()
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      stop()
    }
  }, [enabled])

  return fps
}