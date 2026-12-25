import { useState } from 'react'
import type { ReactElement } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { PageShell, Reveal, SectionLabel } from '../components/PageShell'
import { BUTTON_OUTLINE, ExternalLink, TransitionLink } from '../components/TransitionLink'
import { EditorialPortrait } from '../components/about/EditorialPortrait'
import { StudioLanyard } from '../components/about/StudioLanyard'
import { ABOUT_PROFILE, LEARNING_TRACKS, PORTRAIT_ASSETS } from '../data/portfolioData'
import { usePointerFine } from '../hooks/usePointerFine'
import { MOTION } from '../types/portfolio'
import type { LearningTrack } from '../types/portfolio'

const ALLOWED_FACTS = new Set(['based in', 'studying'])

type TrackFilter = 'all' | 'github' | 'active'

interface FilterOption {
  id: TrackFilter
  label: string
}

const TRACK_FILTERS: FilterOption[] = [
  { id: 'all', label: 'All' },
  { id: 'github', label: 'On GitHub' },
  { id: 'active', label: 'Active topics' },
]

function matchesTrackFilter(track: LearningTrack, filter: TrackFilter): boolean {
  if (filter === 'github') {
    return track.repoUrl !== null
  }
  if (filter === 'active') {
    return track.repoUrl === null
  }
  return true
}

export function About(): ReactElement {
  const pointerFine = usePointerFine()
  const reduceMotion = useReducedMotion()
  const [filter, setFilter] = useState<TrackFilter>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const visibleFacts = ABOUT_PROFILE.facts.filter((fact) =>
    ALLOWED_FACTS.has(fact.label.toLowerCase()),
  )
  const visibleTracks = LEARNING_TRACKS.filter((track) => matchesTrackFilter(track, filter))

  const toggleTrack = (id: string): void => {
    setExpandedId((current) => (current === id ? null : id))
  }

  return (
    <PageShell title="About — Shashwat Tripathi">
      <header className="pb-10 md:pb-14">
        <SectionLabel index="01" label="About" />
        <h1 className="mt-4 font-sculpt text-[clamp(3rem,10.5vw,8rem)] font-extrabold leading-[0.88] tracking-sculpt">
          About
        </h1>
        <p className="mt-4 max-w-2xl font-sans text-[clamp(1.1rem,2vw,1.45rem)] font-medium leading-[1.45] text-ink-secondary">
          Computer Engineering (AI &amp; ML) student in Mumbai — curious about how modern tech
          works under the hood.
        </p>
      </header>

      <section
        aria-label="Personal background"
        className="grid gap-10 border-t border-line-hairline pt-10 md:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] md:items-start md:gap-16"
      >
        <Reveal>
          <figure className="relative mx-auto w-full max-w-[380px] md:mx-0">
            <EditorialPortrait
              src={PORTRAIT_ASSETS.secondary}
              alt="Editorial portrait of Shashwat Tripathi"
              className="w-full"
            />
            <figcaption className="mt-3 flex items-center justify-between font-mono text-[10px] tracking-index text-ink-muted">
              <span>FIG. 02 · ARCHIVAL STUDY</span>
              <span>{pointerFine ? 'HOVER FOR COLOR' : 'TOUCH FOR COLOR'}</span>
            </figcaption>
          </figure>
        </Reveal>

        <div className="flex min-w-0 flex-col justify-between gap-10">
          <Reveal delay={0.08}>
            <div className="max-w-[60ch] space-y-5 font-sans text-[16px] leading-[1.72] text-ink-secondary md:text-[17px]">
              {ABOUT_PROFILE.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index === 0
                      ? 'text-[18px] font-medium leading-[1.6] text-ink md:text-[20px]'
                      : undefined
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.14}>
            <dl className="divide-y divide-line-hairline border-y border-line-hairline">
              {visibleFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="grid grid-cols-[minmax(0,132px)_minmax(0,1fr)] gap-4 py-4 sm:grid-cols-[170px_1fr]"
                >
                  <dt className="font-mono text-[11px] tracking-index text-ink-muted">
                    {fact.label.toUpperCase()}
                  </dt>
                  <dd className="font-sans text-[15px] font-medium text-ink">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section aria-label="Learning tracks" className="mt-20 border-t border-line-hairline pt-12">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel index="01.A" label="Learning tracks" />
              <h2 className="mt-3 font-display text-[clamp(1.9rem,4vw,3.1rem)] font-semibold leading-[1.05] tracking-tightest">
                What I am studying
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div
                role="tablist"
                aria-label="Filter learning tracks"
                className="inline-flex items-center rounded-full border border-line-hairline bg-surface/60 p-1"
              >
                {TRACK_FILTERS.map((option) => {
                  const active = filter === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      data-cursor="link"
                      onClick={() => {
                        setFilter(option.id)
                        setExpandedId(null)
                      }}
                      className={
                        'relative rounded-full px-3.5 py-1.5 font-sans text-[12px] font-medium tracking-[-0.01em] transition-colors ' +
                        (active ? 'text-ink-inverted' : 'text-ink-secondary hover:text-ink')
                      }
                    >
                      {active && (
                        <motion.span
                          layoutId="track-filter"
                          transition={
                            reduceMotion ? { duration: 0 } : { type: 'spring', ...MOTION.NAV_PILL_SPRING }
                          }
                          className="absolute inset-0 rounded-full bg-inverted"
                        />
                      )}
                      <span className="relative z-[1]">{option.label}</span>
                    </button>
                  )
                })}
              </div>

              <span className="font-mono text-[11px] tracking-index text-ink-muted tabular-nums">
                {String(visibleTracks.length).padStart(2, '0')} OF{' '}
                {String(LEARNING_TRACKS.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </Reveal>

        <div className="mt-8 grid border-l border-t border-line-hairline sm:grid-cols-2 lg:grid-cols-3">
          {visibleTracks.map((track, index) => {
            const isOpen = expandedId === track.id
            const hasDetails = Boolean(track.detail || track.milestone)
            return (
              <motion.article
                key={track.id}
                layout={!reduceMotion}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.32,
                  delay: reduceMotion ? 0 : (index % 3) * 0.04,
                  ease: MOTION.PAGE_REVEAL_EASE,
                }}
                className={
                  'flex h-full flex-col justify-between border-b border-r border-line-hairline transition-colors ' +
                  (isOpen ? 'bg-surface/80' : 'hover:bg-surface/60')
                }
              >
                <div className="flex h-full flex-col">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`track-detail-${track.id}`}
                    data-cursor="link"
                    onClick={() => toggleTrack(track.id)}
                    className="flex w-full flex-1 flex-col justify-start p-6 text-left sm:p-7"
                  >
                    <div className="flex w-full items-center justify-between font-mono text-[10px] tracking-index text-ink-muted">
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <span className="inline-flex items-center gap-2">
                        <span>{track.language.toUpperCase()}</span>
                        {hasDetails && (
                          <ChevronDown
                            size={13}
                            aria-hidden="true"
                            className={
                              'transition-transform duration-300 ' + (isOpen ? 'rotate-180 text-ink' : '')
                            }
                          />
                        )}
                      </span>
                    </div>

                    <h3 className="mt-5 font-sans text-xl font-semibold tracking-[-0.02em] text-ink">
                      {track.title}
                    </h3>
                    <p className="mt-2.5 font-sans text-[14px] leading-[1.65] text-ink-secondary">
                      {track.note}
                    </p>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && hasDetails && (
                      <motion.div
                        id={`track-detail-${track.id}`}
                        key="detail"
                        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.28,
                          ease: MOTION.PAGE_REVEAL_EASE,
                        }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-3 border-t border-line-hairline px-6 py-4 sm:px-7">
                          {track.detail && (
                            <p className="font-sans text-[13.5px] leading-[1.65] text-ink-secondary">
                              {track.detail}
                            </p>
                          )}
                          {track.milestone && (
                            <p className="font-mono text-[10.5px] leading-[1.5] tracking-[0.04em] text-ink-muted">
                              <span className="text-ink">CURRENT · </span>
                              {track.milestone}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {track.repoUrl && (
                    <div className="mt-auto px-6 pb-6 pt-1 sm:px-7 sm:pb-7">
                      <ExternalLink
                        href={track.repoUrl}
                        className="inline-flex items-center gap-1.5 font-sans text-[13px] font-medium text-ink underline underline-offset-4 transition-opacity hover:opacity-75"
                      >
                        Notes on GitHub
                      </ExternalLink>
                    </div>
                  )}
                </div>
              </motion.article>
            )
          })}
        </div>
      </section>

      <section
        aria-label="Next steps"
        className="mt-20 flex flex-wrap items-end justify-between gap-6 border-t border-line-hairline pt-12"
      >
        <Reveal>
          <p className="font-mono text-[11px] tracking-index text-ink-muted">KEEP EXPLORING</p>
          <h2 className="mt-2.5 font-serif text-[clamp(1.9rem,4vw,3rem)] italic leading-tight text-ink">
            Want to talk through an idea or swap notes?
          </h2>
        </Reveal>

        <Reveal delay={0.08} className="flex flex-wrap gap-3">
          <TransitionLink to="/connect" className={BUTTON_OUTLINE} holdKey="about-connect">
            Write a note
          </TransitionLink>
        </Reveal>
      </section>

      <section
        aria-label="Studio ID badge"
        className="mt-16 flex flex-col items-center border-t border-line-hairline pt-10"
      >
        <p className="font-mono text-[10px] tracking-index text-ink-muted">
          STUDIO ID · BUILDER PASS
        </p>
        <div className="mt-3 w-full">
          <StudioLanyard />
        </div>
      </section>
    </PageShell>
  )
}
