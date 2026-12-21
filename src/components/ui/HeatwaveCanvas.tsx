import { Suspense, lazy } from 'react'
import type { ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'
import { useNearViewport } from '../../hooks/useNearViewport'
import { usePointerFine } from '../../hooks/usePointerFine'
import type { HeatwaveSource } from '../../vendor/Heatwave'

const Heatwave = lazy(() => import('../../vendor/Heatwave'))

const PAPER_COLORS: string[] = ['#1E1E1E', '#4A4A48', '#8A8A87', '#C4C4C1']
const INK_COLORS: string[] = ['#E8E8E6', '#A8A8A5', '#5E5E5B', '#2A2A2A']

export interface HeatwaveCanvasProps {
  source?: HeatwaveSource
  strength?: number
  paused?: boolean
  className?: string
}

export function HeatwaveCanvas({
  source = 'bottom',
  strength = 1,
  paused = false,
  className = 'absolute inset-x-0 bottom-0 h-[78vh]',
}: HeatwaveCanvasProps): ReactElement {
  const { isInk } = useTheme()
  const reduceMotion = useReducedMotion()
  const pointerFine = usePointerFine()
  const { ref, near } = useNearViewport<HTMLDivElement>('0px')
  const opacity = Math.min(1, (isInk ? 0.42 : 0.3) * strength)

  return (
    <div ref={ref} aria-hidden="true" className={'pointer-events-none z-0 ' + className}>
      {reduceMotion ? null : (
        <Suspense fallback={null}>
          <Heatwave
            colors={isInk ? INK_COLORS : PAPER_COLORS}
            backgroundColor="transparent"
            source={source}
            spacing={1.2}
            spread={1.1}
            heat={0.8}
            fill={0.12}
            haze={0.18}
            grain={0.35}
            speed={0.55}
            fade={0.35}
            opacity={opacity}
            intro
            mouseInteraction={pointerFine}
            mouseStrength={0.6}
            clickWave={false}
            paused={paused || !near}
            dpr={pointerFine ? undefined : 1}
            className="h-full w-full"
          />
        </Suspense>
      )}
    </div>
  )
}