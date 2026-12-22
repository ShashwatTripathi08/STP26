import type { ReactElement } from 'react'

export function RegistrationGrid(): ReactElement {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="reg-grid" />

      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: 'calc(0.04 + var(--pointer-energy) * 0.085)',
          background:
            'radial-gradient(560px circle at var(--pointer-x) var(--pointer-y), var(--ink-primary), transparent 68%)',
        }}
      />

      <span
        className="crop-mark opacity-45"
        style={{ top: 'max(1.25rem, env(safe-area-inset-top))', left: 'var(--page-gutter)' }}
      />
      <span
        className="crop-mark opacity-45"
        style={{ top: 'max(1.25rem, env(safe-area-inset-top))', right: 'var(--page-gutter)' }}
      />
      <span
        className="crop-mark opacity-35"
        style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))', left: 'var(--page-gutter)' }}
      />
      <span
        className="crop-mark opacity-35"
        style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))', right: 'var(--page-gutter)' }}
      />

      <span
        className="absolute hidden h-px w-3 bg-[var(--ink-muted)] opacity-35 md:block"
        style={{ top: '50%', left: 'calc(var(--page-gutter) - 0.5rem)' }}
      />
      <span
        className="absolute hidden h-px w-3 bg-[var(--ink-muted)] opacity-35 md:block"
        style={{ top: '50%', right: 'calc(var(--page-gutter) - 0.5rem)' }}
      />
    </div>
  )
}
