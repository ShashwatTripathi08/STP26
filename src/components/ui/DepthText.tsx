import { Suspense, lazy } from 'react'
import type { CSSProperties, ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'
import { usePointerFine } from '../../hooks/usePointerFine'

const VendorDepthText = lazy(() => import('../../vendor/DepthText'))

const DISPLAY_FONT = "'Syne', 'Space Grotesk', system-ui, sans-serif"
const DEFAULT_SIZE = 'clamp(3.2rem, 12.5vw, 10.5rem)'

export interface DepthTextProps {
  text: string
  fontSize?: string
  depthColor?: string
  className?: string
}

export function DepthText({
  text,
  fontSize = DEFAULT_SIZE,
  depthColor,
  className = '',
}: DepthTextProps): ReactElement {
  const { palette, isInk } = useTheme()
  const reduceMotion = useReducedMotion()
  const pointerFine = usePointerFine()

  const plainStyle: CSSProperties = {
    fontFamily: DISPLAY_FONT,
    fontSize,
    fontWeight: 800,
    letterSpacing: '-0.05em',
    lineHeight: 0.9,
    color: palette.ink,
  }
  const plain = (
    <span className={'block ' + className} style={plainStyle}>
      {text}
    </span>
  )

  if (reduceMotion) {
    return plain
  }

  return (
    <Suspense fallback={plain}>
      <VendorDepthText
        text={text}
        layers={pointerFine ? 30 : 18}
        depth={2.2}
        faceColor={palette.ink}
        depthColor={depthColor ?? (isInk ? '#3A3A3A' : '#B4B4B1')}
        tilt={6}
        pointerTracking={pointerFine}
        autoOrbit
        orbitSpeed={0.25}
        fontSize={fontSize}
        fontWeight={800}
        shadow={false}
        intro
        className={className}
        style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.05em' }}
      />
    </Suspense>
  )
}