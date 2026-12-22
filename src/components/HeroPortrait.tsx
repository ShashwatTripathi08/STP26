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
      <div className="relative aspect-[827/790] w-full overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 aspect-[827/1024] w-full">
          <HalftoneReveal
            src={PORTRAIT_ASSETS.primary}
            alt={HERO_COPY.portraitAlt}
            className="h-full w-full"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'linear-gradient(to top, var(--bg-canvas) 0%, transparent 14%)' }}
        />
      </div>
      <figcaption className="pointer-events-none relative z-10 mt-2 flex items-center justify-between px-0.5 pb-2 font-mono text-[10px] tracking-index text-ink-muted">
        <span>N°01 · PORTRAIT</span>
        <span>{pointerFine ? 'MOVE OVER ME' : 'TOUCH AND DRAG'}</span>
      </figcaption>
    </motion.figure>
  )
}