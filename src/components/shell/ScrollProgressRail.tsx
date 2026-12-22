import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'
import { ArrowUp } from 'lucide-react'
import { useSmoothScroll } from '../../context/SmoothScrollContext'
import { useBackgroundReact } from '../../context/BackgroundReactContext'

export function ScrollProgressRail(): ReactElement {
  const [progress, setProgress] = useState<number>(0)
  const { scrollToTop } = useSmoothScroll()
  const { hoverProps } = useBackgroundReact()

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    let rafId = 0

    const update = (): void => {
      rafId = 0
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      if (maxScroll <= 1) {
        setProgress(0)
        return
      }
      const next = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      setProgress(next)
    }

    const schedule = (): void => {
      if (rafId !== 0) {
        return
      }
      rafId = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId)
      }
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  const percent = String(Math.round(progress * 100)).padStart(2, '0')
  const showTop = progress > 0.08

  return (
    <aside
      aria-label="Reading progress"
      className="pointer-events-none fixed right-2 top-1/2 z-[60] hidden -translate-y-1/2 flex-col items-center gap-2.5 sm:flex md:right-3"
    >
      <span className="tabular rounded-full border border-[var(--border-hairline)] bg-[var(--bg-pill-glass)] px-1.5 py-0.5 font-mono text-[10px] tracking-[0.12em] text-[var(--ink-primary)] backdrop-blur-md">
        {percent}%
      </span>

      <div className="flex items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-pill-glass)] px-1.5 py-2 backdrop-blur-md">
        <div
          role="progressbar"
          aria-valuenow={Math.round(progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Page scroll progress"
          className="relative h-24 w-px overflow-hidden bg-[var(--border-hairline)]"
        >
          <div
            className="absolute inset-x-0 top-0 h-full origin-top bg-[var(--ink-primary)] transition-transform duration-150 ease-out"
            style={{ transform: 'scaleY(' + progress.toFixed(4) + ')' }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollToTop(true)}
        aria-label="Scroll back to top"
        data-cursor="link"
        className={
          'pointer-events-auto flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-pill-glass)] text-[var(--ink-primary)] backdrop-blur-md transition-all duration-300 hover:border-[var(--border-strong)] ' +
          (showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-1 opacity-0')
        }
        {...hoverProps('scroll-rail-top', 0.35)}
      >
        <ArrowUp size={12} strokeWidth={2} aria-hidden="true" />
      </button>
    </aside>
  )
}
