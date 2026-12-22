import { useEffect } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { motion } from 'framer-motion'
import { MOTION } from '../types/portfolio'

interface PageShellProps {
  title?: string
  children: ReactNode
  className?: string
}

export function PageShell({ title, children, className = '' }: PageShellProps): ReactElement {
  useEffect(() => {
    if (title) {
      document.title = title
    }
  }, [title])

  return (
    <motion.main
      className={
        'relative z-10 mx-auto w-full max-w-stage px-[var(--page-gutter)] pb-16 pt-[max(1.5rem,env(safe-area-inset-top))] sm:pr-14 md:pr-16 md:pt-[max(2rem,env(safe-area-inset-top))] ' +
        className
      }
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION.PAGE_REVEAL_DURATION, ease: MOTION.PAGE_REVEAL_EASE, delay: 0.3 }}
    >
      {children}
    </motion.main>
  )
}

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
}

export function Reveal({ children, delay = 0, className = '' }: RevealProps): ReactElement {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, ease: MOTION.PAGE_REVEAL_EASE, delay }}
    >
      {children}
    </motion.div>
  )
}

interface SectionLabelProps {
  index: string
  label: string
  className?: string
}

export function SectionLabel({ index, label, className = '' }: SectionLabelProps): ReactElement {
  return (
    <p className={'font-mono text-[11px] tracking-index text-ink-muted ' + className}>
      {index} · {label.toUpperCase()}
    </p>
  )
}