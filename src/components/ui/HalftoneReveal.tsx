import { Suspense, lazy } from 'react'
import type { ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'
import { useNearViewport } from '../../hooks/useNearViewport'
import { usePointerFine } from '../../hooks/usePointerFine'
import { PortraitFallback, useImageStatus } from '../../lib/imageTools'

const VendorHalftoneReveal = lazy(() => import('../../vendor/HalftoneReveal'))

export interface HalftoneRevealProps {
  src: string
  alt: string
  cellSize?: number
  revealRadius?: number
  className?: string
}

export function HalftoneReveal({
  src,
  alt,
  cellSize = 5,
  revealRadius = 185,
  className = '',
}: HalftoneRevealProps): ReactElement {
  const { palette } = useTheme()
  const reduceMotion = useReducedMotion()
  const pointerFine = usePointerFine()
  const status = useImageStatus(src)
  const { ref, near } = useNearViewport<HTMLDivElement>('120px')
  const live = status === 'ready' && near && !reduceMotion
  const fallback =
    status === 'ready' ? (
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="h-full w-full object-cover object-right-bottom grayscale"
      />
    ) : status === 'error' ? (
      <PortraitFallback src={src} alt={alt} status={status} />
    ) : null

  return (
    <div
      ref={ref}
      role="img"
      aria-label={alt}
      data-cursor="view"
      data-cursor-label="Look"
      className={'relative overflow-hidden ' + className}
    >
      {live ? (
        <Suspense fallback={fallback}>
          <VendorHalftoneReveal
            src={src}
            fit="cover"
            mode="mono"
            shape="dot"
            cellSize={pointerFine ? cellSize : cellSize + 1}
            angle={45}
            dotScale={1}
            inkColor={palette.ink}
            accentColor={palette.ink}
            paperColor={palette.paper}
            invert={false}
            contrast={1.12}
            revealRadius={pointerFine ? revealRadius : 120}
            softness={0.7}
            linger={1.4}
            clickBurst
            intro
            className="h-full w-full"
          />
        </Suspense>
      ) : (
        fallback
      )}
    </div>
  )
}