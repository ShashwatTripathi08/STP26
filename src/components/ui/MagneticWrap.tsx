import { useRef } from 'react'
import type { PointerEvent, ReactElement, ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { usePointerFine } from '../../hooks/usePointerFine'
import { MOTION } from '../../types/portfolio'

export interface MagneticWrapProps {
  children: ReactNode
  strength?: number
  className?: string
}

export function MagneticWrap({ children, strength = 0.35, className = '' }: MagneticWrapProps): ReactElement {
  const pointerFine = usePointerFine()
  const reduceMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, MOTION.MAGNETIC_SPRING)
  const springY = useSpring(y, MOTION.MAGNETIC_SPRING)

  if (!pointerFine || reduceMotion) {
    return <div className={'inline-block ' + className}>{children}</div>
  }

  const handleMove = (event: PointerEvent<HTMLDivElement>): void => {
    const node = ref.current
    if (!node) {
      return
    }
    const box = node.getBoundingClientRect()
    x.set((event.clientX - (box.left + box.width / 2)) * strength)
    y.set((event.clientY - (box.top + box.height / 2)) * strength)
  }

  const handleLeave = (): void => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className={'inline-block ' + className}
      style={{ x: springX, y: springY }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </motion.div>
  )
}