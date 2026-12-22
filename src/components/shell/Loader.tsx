import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'
import { motion } from 'framer-motion'
import { useMumbaiClock } from '../../hooks/useMumbaiClock'
import { useSmoothScroll } from '../../context/SmoothScrollContext'
import { CONTACT_INFO } from '../../data/portfolioData'
import { MOTION } from '../../types/portfolio'

export const LOADER_SESSION_KEY = 'st-portfolio-loader-seen'
export const LOADER_DONE_EVENT = 'st-portfolio-loader-done'

export function hasSeenLoader(): boolean {
  try {
    return window.sessionStorage.getItem(LOADER_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

function markLoaderSeen(): void {
  try {
    window.sessionStorage.setItem(LOADER_SESSION_KEY, '1')
  } catch {
    return
  }
}

const FONT_WAIT_LIMIT_MS = 2500
const EXIT_DELAY_MS = 260

interface LoaderProps {
  onComplete: () => void
}

export function Loader({ onComplete }: LoaderProps): ReactElement {
  const [progress, setProgress] = useState<number>(0)
  const [exiting, setExiting] = useState<boolean>(false)
  const clock = useMumbaiClock()
  const { setLocked } = useSmoothScroll()

  useEffect(() => {
    setLocked(true)
    return () => {
      setLocked(false)
    }
  }, [setLocked])

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reduceMotion ? 400 : 1500
    const startedAt = performance.now()
    let fontsReady = false
    let frameId = 0
    let exitTimer = 0
    let fontTimeout = 0
    let cancelled = false

    const fontsPromise: Promise<unknown> = document.fonts ? document.fonts.ready : Promise.resolve()
    const timeoutPromise = new Promise<void>((resolve) => {
      fontTimeout = window.setTimeout(resolve, FONT_WAIT_LIMIT_MS)
    })
    void Promise.race([fontsPromise, timeoutPromise])
      .then(() => {
        fontsReady = true
      })
      .catch(() => {
        fontsReady = true
      })

    const tick = (now: number): void => {
      if (cancelled) {
        return
      }
      const t = Math.min(1, (now - startedAt) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const cap = fontsReady ? 100 : 96
      const value = Math.min(cap, Math.round(eased * 100))
      setProgress(value)
      if (value >= 100) {
        exitTimer = window.setTimeout(() => {
          setExiting(true)
        }, EXIT_DELAY_MS)
        return
      }
      frameId = window.requestAnimationFrame(tick)
    }
    frameId = window.requestAnimationFrame(tick)

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frameId)
      window.clearTimeout(exitTimer)
      window.clearTimeout(fontTimeout)
    }
  }, [])

  const handleAnimationComplete = (): void => {
    if (!exiting) {
      return
    }
    markLoaderSeen()
    window.dispatchEvent(new Event(LOADER_DONE_EVENT))
    onComplete()
  }

  return (
    <motion.div
      role="status"
      aria-label="Loading the portfolio"
      className="fixed inset-0 z-[85] flex flex-col justify-between bg-inverted px-[var(--page-gutter)] pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-ink-inverted"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={{ clipPath: exiting ? 'inset(0% 0% 100% 0%)' : 'inset(0% 0% 0% 0%)' }}
      transition={{ duration: MOTION.CURTAIN_DURATION, ease: MOTION.CURTAIN_EASE }}
      onAnimationComplete={handleAnimationComplete}
    >
      <div className="flex items-start justify-between font-mono text-xs tracking-index">
        <span>{CONTACT_INFO.name}</span>
        <span className="tabular">Mumbai · {clock}</span>
      </div>

      <div className="flex flex-col gap-6">
        <span className="font-sculpt text-[clamp(7rem,30vw,26rem)] font-extrabold leading-[0.8] tracking-sculpt">ST</span>
        <div className="flex items-end justify-between gap-6">
          <span className="max-w-[16rem] font-serif text-xl italic leading-snug">Computer Engineering, AI &amp; ML</span>
          <span className="tabular font-mono text-[clamp(2.5rem,9vw,7rem)] leading-none">
            {String(progress).padStart(3, '0')}
          </span>
        </div>
        <div className="h-px w-full bg-ink-inverted/20">
          <div
            className="h-px origin-left bg-ink-inverted"
            style={{ transform: 'scaleX(' + progress / 100 + ')' }}
          />
        </div>
      </div>
    </motion.div>
  )
}