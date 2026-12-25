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
  className = 'h-[74vh] min-h-[460px] w-full',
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

  const gridCols = plates.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-4'

  const stillList = sources ? (
    <ul className={'grid h-full w-full grid-cols-1 gap-4 sm:grid-cols-2 ' + gridCols}>
      {sources.map((source, index) => (
        <li key={plates[index].id} className="group relative overflow-hidden rounded-[10px] border border-line-hairline bg-surface">
          <img
            src={source}
            alt={plates[index].title}
            draggable={false}
            decoding="async"
            className="h-full w-full object-cover object-top"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 pb-4 pt-12 text-white">
            <span className="font-display text-base font-semibold leading-tight">{plates[index].title}</span>
            <span className="mt-0.5 font-sans text-xs text-white/80">{plates[index].caption}</span>
          </div>
        </li>
      ))}
    </ul>
  ) : null

  return (
    <div ref={ref} data-cursor="drag" data-cursor-label="Drag" className={'relative text-ink ' + className}>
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
            cardHeight={0.56}
            gap={20}
            fit="landscape"
            radius={10}
            lensWidth={0.8}
            lensHeight={1.12}
            tilt={48}
            bend={0.22}
            reach={0.3}
            dispersion={0.04}
            squeeze={0.14}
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