import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import type { ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'
import { useNearViewport } from '../../hooks/useNearViewport'
import { useResolvedSources } from '../../lib/imageTools'
import type { PlateSpec } from '../../lib/imageTools'
import type { MorphTransition } from '../../vendor/MorphSlider'

const VendorMorphSlider = lazy(() => import('../../vendor/MorphSlider'))

export interface MorphSlide {
  src: string | null
  caption: string
  spec: PlateSpec
}

export interface MorphSliderProps {
  slides: MorphSlide[]
  autoplay?: boolean
  initialIndex?: number
  transition?: MorphTransition
  radius?: number
  showCaptions?: boolean
  showControls?: boolean
  showIndicators?: boolean
  onIndexChange?: (index: number) => void
  onSelect?: (index: number) => void
  className?: string
}

export function MorphSlider({
  slides,
  autoplay = false,
  initialIndex = 0,
  transition = 'melt',
  radius = 12,
  showCaptions = true,
  showControls = true,
  showIndicators = true,
  onIndexChange,
  onSelect,
  className = 'h-[52vh] min-h-[300px] w-full',
}: MorphSliderProps): ReactElement {
  const reduceMotion = useReducedMotion()
  const { isInk, palette } = useTheme()
  const { ref, near } = useNearViewport<HTMLDivElement>('160px')
  const plateRequests = useMemo(
    () => slides.map((slide) => ({ src: slide.src, spec: slide.spec })),
    [slides],
  )
  const sources = useResolvedSources(plateRequests)
  const safeInitial = slides.length > 0 ? ((initialIndex % slides.length) + slides.length) % slides.length : 0
  const [fallbackIndex, setFallbackIndex] = useState<number>(safeInitial)

  useEffect(() => {
    setFallbackIndex(safeInitial)
  }, [safeInitial])

  const vendorItems = useMemo(
    () =>
      sources
        ? sources.map((image, index) => ({
            image,
            caption: slides[index] ? slides[index].caption : '',
          }))
        : [],
    [sources, slides],
  )

  const currentStillSrc = sources ? sources[fallbackIndex] ?? sources[0] : undefined
  const currentStillCaption = slides[fallbackIndex] ? slides[fallbackIndex].caption : ''

  const handleFallbackCycle = (delta: number): void => {
    if (slides.length < 2) return
    const next = (fallbackIndex + delta + slides.length) % slides.length
    setFallbackIndex(next)
    onIndexChange?.(next)
  }

  const still = (
    <div className="relative h-full w-full bg-canvas-deep">
      {currentStillSrc ? (
        <img
          src={currentStillSrc}
          alt={currentStillCaption}
          draggable={false}
          onClick={onSelect ? () => onSelect(fallbackIndex) : undefined}
          className={'h-full w-full object-cover ' + (onSelect ? 'cursor-pointer' : '')}
        />
      ) : null}
      {reduceMotion && showCaptions && currentStillCaption ? (
        <span className="pointer-events-none absolute bottom-4 left-4 right-24 truncate rounded-lg border border-white/20 bg-[rgba(18,18,20,0.72)] px-3.5 py-2 text-[13px] font-medium text-[#f2f2f0] backdrop-blur-md sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-[65%]">
          {currentStillCaption}
        </span>
      ) : null}
      {reduceMotion && showControls && slides.length > 1 ? (
        <div className="pointer-events-none absolute left-0 right-0 top-1/2 flex -translate-y-1/2 justify-between px-3 sm:px-4">
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => handleFallbackCycle(-1)}
            className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[rgba(18,18,20,0.68)] text-[#f2f2f0] backdrop-blur-md"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => handleFallbackCycle(1)}
            className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[rgba(18,18,20,0.68)] text-[#f2f2f0] backdrop-blur-md"
          >
            ›
          </button>
        </div>
      ) : null}
    </div>
  )

  return (
    <div
      ref={ref}
      data-cursor={onSelect ? 'view' : 'drag'}
      data-cursor-label={onSelect ? 'Open' : 'Drag'}
      className={'relative overflow-hidden ' + className}
      style={{ borderRadius: radius }}
    >
      {sources && vendorItems.length > 0 && near && !reduceMotion ? (
        <Suspense fallback={still}>
          <VendorMorphSlider
            items={vendorItems}
            startIndex={safeInitial}
            transition={transition}
            duration={1.05}
            autoplay={autoplay}
            autoplayDelay={4500}
            loop
            radius={radius}
            overlayColor={isInk ? '#0e0e10' : '#1e1e1e'}
            placeholderColor={palette.paperDeep}
            showCaptions={showCaptions}
            showControls={showControls}
            showIndicators={showIndicators}
            onIndexChange={onIndexChange}
            onSelect={onSelect}
            className="h-full w-full"
          />
        </Suspense>
      ) : (
        still
      )}
    </div>
  )
}