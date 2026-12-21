import { Suspense, lazy } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'
import { useNearViewport } from '../../hooks/useNearViewport'
import { CONTACT_INFO } from '../../data/portfolioData'

const VendorReflectiveCard = lazy(() => import('../../vendor/ReflectiveCard'))

export interface ReflectiveCardProps {
  name?: string
  role?: string
  badge?: string
  status?: string
  idLabel?: string
  idValue?: string
  width?: number
  height?: number
  children?: ReactNode
  className?: string
}

export function ReflectiveCard({
  name = CONTACT_INFO.name,
  role = 'Computer Engineering · AI & ML',
  badge = 'Builder',
  status = 'Building',
  idLabel = 'Based in',
  idValue = CONTACT_INFO.city,
  width = 320,
  height = 500,
  children,
  className = '',
}: ReflectiveCardProps): ReactElement {
  const { isInk, palette } = useTheme()
  const reduceMotion = useReducedMotion()
  const { ref, near } = useNearViewport<HTMLDivElement>('160px')

  const fallback = (
    <div
      className="flex flex-col justify-between rounded-3xl border border-line-hairline p-6"
      style={{ width, height, backgroundColor: palette.paperDeep, color: palette.ink }}
    >
      <div className="flex items-center justify-between font-mono text-[11px] tracking-index">
        <span>{badge.toUpperCase()}</span>
        <span>{status.toUpperCase()}</span>
      </div>
      <div>
        <p className="font-sculpt text-3xl font-extrabold leading-none tracking-sculpt">{name}</p>
        <p className="mt-2 text-sm" style={{ color: palette.muted }}>
          {role}
        </p>
      </div>
      <div className="font-mono text-[11px] tracking-index" style={{ color: palette.muted }}>
        {idLabel.toUpperCase()} · {idValue}
      </div>
    </div>
  )

  return (
    <div ref={ref} className={'inline-block ' + className} style={{ minWidth: width, minHeight: height }}>
      {near && !reduceMotion ? (
        <Suspense fallback={fallback}>
          <VendorReflectiveCard
            name={name}
            role={role}
            badge={badge}
            status={status}
            statusColor="#1F9D55"
            idLabel={idLabel}
            idValue={idValue}
            theme={isInk ? 'dark' : 'light'}
            webcam={false}
            width={width}
            height={height}
            radius={24}
            enableTilt
            tiltStrength={10}
            intro
          >
            {children}
          </VendorReflectiveCard>
        </Suspense>
      ) : (
        fallback
      )}
    </div>
  )
}