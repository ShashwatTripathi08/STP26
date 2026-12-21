import { Suspense, lazy } from 'react'
import type { ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useNearViewport } from '../../hooks/useNearViewport'
import { useResolvedSources } from '../../lib/imageTools'
import type { PlateSpec } from '../../lib/imageTools'

const VendorMorphSlider = lazy(() => import('../../vendor/MorphSlider'))

export interface MorphSlide {
  src: string | null
  caption: string
  spec: PlateSpec
}

export interface MorphSliderProps {
  slides: MorphSlide[]
  autoplay?: boolean
  className?: string
}

export function MorphSlider({
  slides,
  autoplay = false,
  className = 'h-[60vh] min-h-[320px] w-full',
}: MorphSliderProps): ReactElement {
  const reduceMotion = useReducedMotion()
  const { ref, near } = useNearViewport<HTMLDivElement>('160px')
  const sources = useResolvedSources(slides.map((slide) => ({ src: slide.src, spec: slide.spec })))
  const first = sources ? sources[0] : undefined

  const still = first ? (
    <img src={first} alt={slides[0] ? slides[0].caption : ''} draggable={false} className="h-full w-full object-cover" />
  ) : null

  return (
    <div ref={ref} data-cursor="drag" data-cursor-label="Drag" className={'relative overflow-hidden ' + className}>
      {sources && near && !reduceMotion ? (
        <Suspense fallback={still}>
          <VendorMorphSlider
            items={sources.map((image, index) => ({ image, caption: slides[index] ? slides[index].caption : '' }))}
            transition="melt"
            duration={1.1}
            autoplay={autoplay}
            autoplayDelay={4500}
            loop
            radius={6}
            showCaptions
            showControls
            showIndicators
            className="h-full w-full"
          />
        </Suspense>
      ) : (
        still
      )}
    </div>
  )
}