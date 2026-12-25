import type { CSSProperties, ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'

export interface AmbientGlowProps {
  className?: string
}

const KEYFRAMES = `
@keyframes ambientGlowDriftA {
  0% {
    transform: translate3d(-4%, -3%, 0) scale(1);
  }
  50% {
    transform: translate3d(5%, 4%, 0) scale(1.07);
  }
  100% {
    transform: translate3d(-2%, 6%, 0) scale(0.98);
  }
}

@keyframes ambientGlowDriftB {
  0% {
    transform: translate3d(4%, 3%, 0) scale(1.04);
  }
  50% {
    transform: translate3d(-5%, -4%, 0) scale(0.96);
  }
  100% {
    transform: translate3d(2%, -5%, 0) scale(1.06);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ambient-glow-blob-a,
  .ambient-glow-blob-b,
  .ambient-glow-parallax {
    animation: none !important;
    transform: none !important;
  }
}
`

export function AmbientGlow({ className = '' }: AmbientGlowProps): ReactElement {
  const { isInk } = useTheme()
  const reduceMotion = useReducedMotion() ?? false

  const primaryOpacity = isInk ? 0.125 : 0.08
  const secondaryOpacity = isInk ? 0.095 : 0.06
  const pointerOpacity = isInk ? 0.05 : 0.032

  const maskStyle: CSSProperties = {
    maskImage: 'linear-gradient(to bottom, black 0%, black 70%, transparent 100%)',
    WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 70%, transparent 100%)',
  }

  const parallaxStyle: CSSProperties = reduceMotion
    ? {}
    : {
        transform:
          'translate3d(calc((var(--pointer-x) - 50vw) * 0.035), calc((var(--pointer-y) - 50vh) * 0.03), 0)',
        transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
      }

  const blobAStyle: CSSProperties = {
    background: 'radial-gradient(circle at center, var(--ink-primary) 0%, transparent 66%)',
    opacity: primaryOpacity,
    filter: 'blur(96px)',
    animation: reduceMotion ? undefined : 'ambientGlowDriftA 22s ease-in-out infinite alternate',
  }

  const blobBStyle: CSSProperties = {
    background: 'radial-gradient(circle at center, var(--ink-primary) 0%, transparent 68%)',
    opacity: secondaryOpacity,
    filter: 'blur(110px)',
    animation: reduceMotion ? undefined : 'ambientGlowDriftB 28s ease-in-out infinite alternate',
  }

  const pointerStyle: CSSProperties = {
    background:
      'radial-gradient(520px circle at var(--pointer-x) var(--pointer-y), var(--ink-primary), transparent 68%)',
    opacity: pointerOpacity,
    filter: 'blur(42px)',
  }

  return (
    <div
      aria-hidden="true"
      className={'pointer-events-none select-none ' + className}
      style={maskStyle}
    >
      <style>{KEYFRAMES}</style>

      <div
        className="ambient-glow-parallax absolute inset-0 will-change-transform"
        style={parallaxStyle}
      >
        <div
          className="ambient-glow-blob-a absolute -left-[10%] top-[6%] h-[58vw] max-h-[760px] min-h-[340px] w-[58vw] max-w-[760px] min-w-[340px] rounded-full will-change-transform"
          style={blobAStyle}
        />
        <div
          className="ambient-glow-blob-b absolute -right-[8%] bottom-[4%] h-[62vw] max-h-[820px] min-h-[360px] w-[62vw] max-w-[820px] min-w-[360px] rounded-full will-change-transform"
          style={blobBStyle}
        />
      </div>

      {reduceMotion ? null : (
        <div className="absolute inset-0" style={pointerStyle} />
      )}
    </div>
  )
}
