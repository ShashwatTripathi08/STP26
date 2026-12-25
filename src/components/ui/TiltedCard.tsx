import { Suspense, lazy, useEffect, useRef } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { isLightColor, resolveCssColor, useImageStatus } from '../../lib/imageTools'

const VendorTiltedCard = lazy(() => import('../../vendor/TiltedCard'))

export interface TiltedCardProps {
  index: string
  title: string
  caption: string
  accent: string
  imageSrc: string | null
  height?: number
  onClick?: () => void
  className?: string
}

interface PlateProps {
  index: string
  title: string
  caption: string
  accent: string
}

function Plate({ index, title, caption, accent }: PlateProps): ReactElement {
  const background = resolveCssColor(accent)
  const foreground = isLightColor(background) ? '#1E1E1E' : '#E8E8E6'
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-6"
      style={{ backgroundColor: background, color: foreground }}
    >
      <span className="font-sculpt text-[clamp(5rem,12vw,9rem)] font-extrabold leading-[0.8] tracking-sculpt">
        {index}
      </span>
      <div>
        <p className="font-display text-xl font-semibold leading-tight">{title}</p>
        <p className="mt-1 font-sans text-sm opacity-75">{caption}</p>
      </div>
    </div>
  )
}

export function TiltedCard({
  index,
  title,
  caption,
  accent,
  imageSrc,
  height = 360,
  onClick,
  className = '',
}: TiltedCardProps): ReactElement {
  const { theme } = useTheme()
  const status = useImageStatus(imageSrc)
  const ready = status === 'ready' && imageSrc !== null
  const frameRef = useRef<HTMLDivElement>(null)
  const spotRef = useRef<HTMLSpanElement>(null)
  const canSpotlightRef = useRef<boolean>(false)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    canSpotlightRef.current = fine && !reduced
  }, [])

  const updateSpotlight = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (!canSpotlightRef.current || (event.pointerType !== 'mouse' && event.pointerType !== 'pen')) {
      return
    }
    const frame = frameRef.current
    const spot = spotRef.current
    if (!frame || !spot) {
      return
    }
    const rect = frame.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    spot.style.setProperty('--spot-x', `${x.toFixed(1)}px`)
    spot.style.setProperty('--spot-y', `${y.toFixed(1)}px`)
    spot.style.opacity = '1'
  }

  const hideSpotlight = (): void => {
    const spot = spotRef.current
    if (spot) {
      spot.style.opacity = '0'
    }
  }

  const plate = <Plate key={theme} index={index} title={title} caption={caption} accent={accent} />

  const spotlightOverlay = (
    <span
      ref={spotRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[3] opacity-0 transition-opacity duration-300 ease-out"
      style={{
        background:
          theme === 'ink'
            ? 'radial-gradient(300px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.06) 40%, transparent 72%)'
            : 'radial-gradient(300px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(255, 255, 255, 0.26), rgba(255, 255, 255, 0.08) 42%, transparent 74%)',
      }}
    />
  )

  const mediaContent = ready ? (
    <div className="relative h-full w-full overflow-hidden bg-surface">
      <img
        src={imageSrc}
        alt={title}
        draggable={false}
        decoding="async"
        className="pointer-events-none h-full w-full object-cover object-left-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
      />
      {spotlightOverlay}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] flex flex-col justify-end bg-gradient-to-t from-black/75 via-black/32 to-transparent px-5 pb-5 pt-16 text-white opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <span className="font-mono text-[11px] tracking-index text-white/80">{index}</span>
        <span className="mt-0.5 font-display text-lg font-semibold leading-tight md:text-xl">{title}</span>
      </div>
    </div>
  ) : (
    <div className="relative h-full w-full overflow-hidden">
      {plate}
      {spotlightOverlay}
    </div>
  )

  return (
    <div
      ref={frameRef}
      className={'group w-full ' + className}
      data-cursor="view"
      data-cursor-label="Open"
      style={{ height }}
      onPointerEnter={updateSpotlight}
      onPointerMove={updateSpotlight}
      onPointerLeave={hideSpotlight}
    >
      <Suspense fallback={<div className="h-full w-full overflow-hidden rounded-[10px]">{plate}</div>}>
        <VendorTiltedCard
          imageSrc={undefined}
          altText={title}
          captionText={title}
          containerHeight={height}
          containerWidth="100%"
          imageHeight={height}
          imageWidth="100%"
          scaleOnHover={1.03}
          rotateAmplitude={8}
          showTooltip={false}
          perspective={1000}
          glare={0.14}
          radius={10}
          gyroscope={false}
          floating={false}
          intro
          displayOverlayContent={false}
          onClick={onClick}
        >
          {mediaContent}
        </VendorTiltedCard>
      </Suspense>
    </div>
  )
}