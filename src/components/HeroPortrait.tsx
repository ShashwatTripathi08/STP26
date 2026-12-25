import type { ReactElement } from 'react'
import { motion } from 'framer-motion'
import { HalftoneReveal } from './ui/HalftoneReveal'
import { HERO_COPY, PORTRAIT_ASSETS } from '../data/portfolioData'
import { useSiteReady } from '../hooks/useSiteReady'
import { MOTION } from '../types/portfolio'

export interface HeroPortraitProps {
  className?: string
}

export function HeroPortrait({ className = '' }: HeroPortraitProps): ReactElement {
  const ready = useSiteReady()

  return (
    <motion.figure
      className={'relative m-0 w-full ' + className}
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      animate={{ clipPath: ready ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)' }}
      transition={{ duration: 1.1, ease: MOTION.CURTAIN_EASE, delay: 0.15 }}
    >
      <div className="relative aspect-[762/818] w-full overflow-hidden">
        <HalftoneReveal
          src={PORTRAIT_ASSETS.primary}
          alt={HERO_COPY.portraitAlt}
          className="h-full w-full"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'linear-gradient(to top, var(--bg-canvas) 0%, transparent 12%)' }}
        />
      </div>
    </motion.figure>
  )
}