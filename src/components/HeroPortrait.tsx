import type { ReactElement } from 'react'
import { motion } from 'framer-motion'
import { HalftoneReveal } from './ui/HalftoneReveal'
import { HERO_COPY, PORTRAIT_ASSETS } from '../data/portfolioData'
import { usePointerFine } from '../hooks/usePointerFine'
import { useSiteReady } from '../hooks/useSiteReady'
import { MOTION } from '../types/portfolio'

export interface HeroPortraitProps {
  className?: string
}

export function HeroPortrait({ className = '' }: HeroPortraitProps): ReactElement {
  const ready = useSiteReady()
  const pointerFine = usePointerFine()

  return (
    <motion.figure
      className={'relative m-0 w-full ' + className}
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      animate={{ clipPath: ready ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)' }}
      transition={{ duration: 1.1, ease: MOTION.CURTAIN_EASE, delay: 0.15 }}
    >
      <HalftoneReveal
        src={PORTRAIT_ASSETS.primary}
        alt={HERO_COPY.portraitAlt}
        className="aspect-[1792/2221] w-full"
      />
      <figcaption className="pointer-events-none absolute inset-x-0 top-[14%] flex items-start justify-between px-1 font-mono text-[10px] tracking-index text-ink-muted">
        <span>N°01 · PORTRAIT</span>
        <span>{pointerFine ? 'MOVE OVER ME' : 'TOUCH AND DRAG'}</span>
      </figcaption>
    </motion.figure>
  )
}