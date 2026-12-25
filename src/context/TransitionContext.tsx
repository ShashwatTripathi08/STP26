import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTE_LABELS } from '../data/portfolioData'
import { MOTION } from '../types/portfolio'
import type { RoutePath } from '../types/portfolio'
import { useSmoothScroll } from './SmoothScrollContext'

interface TransitionContextValue {
  navigateWithCurtain: (to: string) => void
  isTransitioning: boolean
}

type SweepPhase = 'cover' | 'reveal'

const TransitionContext = createContext<TransitionContextValue | null>(null)

const SWEEP_DURATION = MOTION.CURTAIN_DURATION * 0.8
const EDGE_START = 112
const EDGE_END = -14
const TEAR_POINTS = 38
const TEAR_AMPLITUDE = 3.1
const LIP_OFFSET = 1.7

const SHEET_COLOR = '#D8D8D5'
const LIP_COLOR = '#F0F0ED'
const SHEET_INK = '#1E1E1E'

const SECTION_ROUTES: RoutePath[] = ['/about', '/projects', '/notes', '/connect']

function routeLabelFor(to: string): string {
  const cleanPath = to.split('?')[0].split('#')[0]
  const section = SECTION_ROUTES.find((route) => cleanPath === route || cleanPath.startsWith(route + '/'))
  return section ? ROUTE_LABELS[section] : ROUTE_LABELS['/']
}

function titleOf(label: string): string {
  const separator = ' · '
  const index = label.indexOf(separator)
  return index === -1 ? label : label.slice(index + separator.length)
}

function makeTear(): number[] {
  const points: number[] = []
  for (let index = 0; index < TEAR_POINTS; index += 1) {
    let value = (Math.random() * 2 - 1) * TEAR_AMPLITUDE
    if (Math.random() < 0.16) {
      value *= 1.9
    }
    points.push(value)
  }
  return points
}

function sweepShape(phase: SweepPhase, edge: number, tear: number[]): string {
  const step = 100 / (tear.length - 1)
  const points = tear.map((offset, index) => (index * step).toFixed(2) + '% ' + (edge + offset).toFixed(2) + '%')
  if (phase === 'cover') {
    return 'polygon(' + points.join(', ') + ', 100% 100%, 0% 100%)'
  }
  return 'polygon(0% 0%, 100% 0%, ' + points.slice().reverse().join(', ') + ')'
}

function wait(ms: number): Promise<void> {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

interface TransitionProviderProps {
  children: ReactNode
}

export function TransitionProvider({ children }: TransitionProviderProps): ReactElement {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const { scrollToTop } = useSmoothScroll()
  const busyRef = useRef<boolean>(false)
  const previousPathRef = useRef<string>(pathname)
  const phaseRef = useRef<SweepPhase>('cover')
  const sheetTearRef = useRef<number[]>(makeTear())
  const lipTearRef = useRef<number[]>(makeTear())
  const edge = useMotionValue<number>(EDGE_START)
  const [label, setLabel] = useState<string>(ROUTE_LABELS['/'])
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false)

  const sheetClip = useTransform(edge, (value) => sweepShape(phaseRef.current, value, sheetTearRef.current))
  const lipClip = useTransform(edge, (value) =>
    sweepShape(phaseRef.current, value + (phaseRef.current === 'cover' ? -LIP_OFFSET : LIP_OFFSET), lipTearRef.current),
  )

  const navigateWithCurtain = useCallback(
    (to: string): void => {
      if (busyRef.current) {
        return
      }
      if (to === pathname || to === pathname + search) {
        scrollToTop(false)
        return
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        navigate(to)
        return
      }

      busyRef.current = true
      setIsTransitioning(true)
      setLabel(routeLabelFor(to))

      const run = async (): Promise<void> => {
        try {
          phaseRef.current = 'cover'
          sheetTearRef.current = makeTear()
          lipTearRef.current = makeTear()
          edge.set(EDGE_START)
          await animate(edge, EDGE_END, { duration: SWEEP_DURATION, ease: MOTION.CURTAIN_EASE })

          navigate(to)
          scrollToTop(true)
          await wait(MOTION.CURTAIN_HOLD_MS)

          phaseRef.current = 'reveal'
          sheetTearRef.current = makeTear()
          lipTearRef.current = makeTear()
          edge.set(EDGE_START)
          await animate(edge, EDGE_END, { duration: SWEEP_DURATION, ease: MOTION.CURTAIN_EASE })
        } finally {
          phaseRef.current = 'cover'
          edge.set(EDGE_START)
          busyRef.current = false
          setIsTransitioning(false)
        }
      }
      void run()
    },
    [edge, navigate, pathname, scrollToTop, search],
  )

  useEffect(() => {
    if (previousPathRef.current === pathname) {
      return
    }
    previousPathRef.current = pathname
    if (!busyRef.current) {
      scrollToTop(true)
    }
  }, [pathname, scrollToTop])

  const value = useMemo<TransitionContextValue>(
    () => ({ navigateWithCurtain, isTransitioning }),
    [navigateWithCurtain, isTransitioning],
  )

  return (
    <TransitionContext.Provider value={value}>
      {children}
      <div
        aria-hidden="true"
        className={(isTransitioning ? 'pointer-events-auto ' : 'pointer-events-none ') + 'fixed inset-0 z-[80]'}
      >
        <motion.div
          className="absolute inset-0 will-change-[clip-path]"
          style={{ clipPath: lipClip, backgroundColor: LIP_COLOR }}
        />
        <motion.div
          className="absolute inset-0 flex items-end justify-between px-[var(--page-gutter)] pb-[max(2.5rem,env(safe-area-inset-bottom))] will-change-[clip-path]"
          style={{ clipPath: sheetClip, backgroundColor: SHEET_COLOR, color: SHEET_INK }}
        >
          <span className="font-mono text-xs tracking-index">{label}</span>
          <span className="font-sculpt text-[clamp(3rem,13vw,11rem)] leading-[0.85] tracking-sculpt">
            {titleOf(label)}
          </span>
        </motion.div>
      </div>
    </TransitionContext.Provider>
  )
}

export function useTransition(): TransitionContextValue {
  const context = useContext(TransitionContext)
  if (!context) {
    throw new Error('useTransition must be used inside TransitionProvider')
  }
  return context
}