import { Suspense, lazy } from 'react'
import type { ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'
import { useNearViewport } from '../hooks/useNearViewport'
import { usePointerFine } from '../hooks/usePointerFine'
import { PortraitFallback, useFlattenedImage } from '../lib/imageTools'

const VendorDitherVeil = lazy(() => import('../vendor/DitherVeil'))

const DARK = '#161616'
const LIGHT = '#E8E8E6'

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
  const { isInk, palette } = useTheme()
  const reduceMotion = useReducedMotion()
  const pointerFine = usePointerFine()
  const { ref, near } = useNearViewport<HTMLDivElement>('120px')
  const flatten = isInk ? '#000000' : '#FFFFFF'
  const { url, status } = useFlattenedImage(src, flatten)
  const live = status === 'ready' && url !== null && near && !reduceMotion
  const fallback = <PortraitFallback src={src} alt={alt} status={status} />

  return (
    <div
      ref={ref}
      role="img"
      aria-label={alt}
      data-cursor="view"
      data-cursor-label="Look"
      className={'relative overflow-hidden ' + className}
      style={{ backgroundColor: palette.paper }}
    >
      {live && url ? (
        <Suspense fallback={fallback}>
          <VendorDitherVeil
            src={url}
            fit="cover"
            pattern="bayer"
            palette="duotone"
            pixelSize={pointerFine ? pixelSize : pixelSize + 1}
            inkColor={isInk ? DARK : palette.ink}
            paperColor={isInk ? LIGHT : palette.paper}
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