import type { ReactElement } from 'react'
import { CURRENTLY_BUILDING } from '../data/portfolioData'
import { TransitionLink } from './TransitionLink'

export function CurrentlyBuildingStrip(): ReactElement {
  return (
    <section aria-label="Currently building" className="border-y border-line-hairline">
      <div className="grid md:grid-cols-[11rem_1fr_1fr_1fr]">
        <div className="flex items-center gap-2 p-5 font-mono text-[11px] tracking-index text-ink-muted">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
          </span>
          NOW BUILDING
        </div>

        {CURRENTLY_BUILDING.map((item) => {
          const body = (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/item:opacity-100"
                style={{ backgroundColor: 'color-mix(in srgb, ' + item.accent + ' 10%, transparent)' }}
              />
              <span className="relative flex items-center gap-2 font-mono text-[11px] tracking-index text-ink-muted">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.accent }} />
                IN PROGRESS
              </span>
              <span className="relative font-display text-xl font-semibold leading-tight">{item.title}</span>
              <span className="relative text-sm text-ink-secondary">{item.note}</span>
            </>
          )
          const classes =
            'group/item relative flex flex-col gap-2 border-t border-line-hairline p-5 md:border-l md:border-t-0'
          return item.slug ? (
            <TransitionLink
              key={item.id}
              to={'/projects/' + item.slug}
              className={classes}
              holdKey={'building-' + item.id}
              strength={0.35}
            >
              {body}
            </TransitionLink>
          ) : (
            <div key={item.id} className={classes}>
              {body}
            </div>
          )
        })}
      </div>
    </section>
  )
}