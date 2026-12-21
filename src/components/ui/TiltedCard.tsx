import { Suspense, lazy } from 'react'
import type { ReactElement } from 'react'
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
        <p className="mt-1 text-sm opacity-75">{caption}</p>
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
  const plate = <Plate key={theme} index={index} title={title} caption={caption} accent={accent} />

  return (
    <div
      className={'w-full ' + className}
      data-cursor="view"
      data-cursor-label="Open"
      style={{ height }}
    >
      <Suspense fallback={<div className="h-full w-full">{plate}</div>}>
        <VendorTiltedCard
          imageSrc={ready ? imageSrc : undefined}
          altText={title}
          captionText={title}
          containerHeight={height}
          containerWidth="100%"
          imageHeight={height}
          imageWidth="100%"
          scaleOnHover={1.04}
          rotateAmplitude={9}
          showTooltip={false}
          perspective={1000}
          glare={0.22}
          radius={10}
          gyroscope={false}
          floating={false}
          intro
          displayOverlayContent={ready}
          overlayContent={
            ready ? (
              <div className="flex h-full w-full flex-col justify-end bg-gradient-to-t from-black/70 to-transparent p-5 text-white">
                <span className="font-mono text-[11px] tracking-index">{index}</span>
                <span className="font-display text-xl font-semibold leading-tight">{title}</span>
              </div>
            ) : null
          }
          onClick={onClick}
        >
          {ready ? null : plate}
        </VendorTiltedCard>
      </Suspense>
    </div>
  )
}