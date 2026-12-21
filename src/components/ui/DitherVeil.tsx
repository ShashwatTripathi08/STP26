import { Suspense, lazy } from 'react'
import type { ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'
import { useNearViewport } from '../../hooks/useNearViewport'
import { usePointerFine } from '../../hooks/usePointerFine'
import { PortraitFallback, useImageStatus } from '../../lib/imageTools'

const VendorDitherVeil = lazy(() => import('../../vendor/DitherVeil'))

export interface DitherVeilProps {
  src: string
  alt: string
  pixelSize?: number
  revealRadius?: number
  className?: string
}

export function DitherVeil({
  src,
  alt,
  pixelSize = 3,
  revealRadius = 190,
  className = '',
}: DitherVeilProps): ReactElement {
  const { palette } = useTheme()
  const reduceMotion = useReducedMotion()
  const pointerFine = usePointerFine()
  const status = useImageStatus(src)
  const { ref, near } = useNearViewport<HTMLDivElement>('120px')
  const live = status === 'ready' && near && !reduceMotion
  const fallback = <PortraitFallback src={src} alt={alt} status={status} />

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
          <VendorDitherVeil
            src={src}
            fit="cover"
            pattern="bayer"
            palette="duotone"
            pixelSize={pointerFine ? pixelSize : pixelSize + 1}
            inkColor={palette.ink}
            paperColor={palette.paper}
            contrast={1.1}
            revealRadius={pointerFine ? revealRadius : 130}
            softness={0.6}
            linger={1.2}
            rim={0}
            clickBurst
            className="h-full w-full"
          />
        </Suspense>
      ) : (
        fallback
      )}
    </div>
  )
}