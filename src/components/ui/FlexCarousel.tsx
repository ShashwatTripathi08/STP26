import { Suspense, lazy } from 'react'
import type { ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTransition } from '../../context/TransitionContext'
import { CAROUSEL_PLATES } from '../../data/portfolioData'
import { useNearViewport } from '../../hooks/useNearViewport'
import { useResolvedSources } from '../../lib/imageTools'
import type { CarouselPlate } from '../../types/portfolio'

const VendorFlexCarousel = lazy(() => import('../../vendor/FlexCarousel'))

export interface FlexCarouselProps {
  plates?: CarouselPlate[]
  autoplay?: boolean
  className?: string
}

export function FlexCarousel({
  plates = CAROUSEL_PLATES,
  autoplay = false,
  className = 'h-[72vh] min-h-[440px] w-full',
}: FlexCarouselProps): ReactElement {
  const { navigateWithCurtain } = useTransition()
  const reduceMotion = useReducedMotion()
  const { ref, near } = useNearViewport<HTMLDivElement>('200px')
  const sources = useResolvedSources(
    plates.map((plate) => ({
      src: plate.imageSrc,
      spec: { index: plate.index, title: plate.title, caption: plate.caption, accent: plate.accent, tone: plate.tone },
    })),
  )

  const stillList = sources ? (
    <ul className="grid h-full w-full grid-cols-2 gap-3 md:grid-cols-4">
      {sources.map((source, index) => (
        <li key={plates[index].id} className="overflow-hidden rounded-lg">
          <img src={source} alt={plates[index].title} draggable={false} className="h-full w-full object-cover" />
        </li>
      ))}
    </ul>
  ) : null

  return (
    <div ref={ref} data-cursor="drag" data-cursor-label="Drag" className={'relative ' + className}>
      {sources && near && !reduceMotion ? (
        <Suspense fallback={null}>
          <VendorFlexCarousel
            items={sources.map((src, index) => ({
              src,
              alt: plates[index].title,
              title: plates[index].title,
              subtitle: plates[index].caption,
            }))}
            preset="liquid"
            intro="rise"
            cardHeight={0.55}
            fit="landscape"
            radius={6}
            squeeze={0.2}
            focusOnClick
            autoplay={autoplay}
            captions
            captureWheel={false}
            onSelect={(index) => {
              const slug = plates[index] ? plates[index].projectSlug : null
              if (slug) {
                navigateWithCurtain('/projects/' + slug)
              }
            }}
            className="h-full w-full"
          />
        </Suspense>
      ) : (
        stillList
      )}
    </div>
  )
}