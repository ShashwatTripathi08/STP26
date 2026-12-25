import { useState } from 'react'
import type { ReactElement } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { CurrentlyBuildingStrip } from './CurrentlyBuildingStrip'
import { AmbientGlow } from './home/AmbientGlow'
import { DepthText } from './ui/DepthText'
import { FlexCarousel } from './ui/FlexCarousel'
import { HeroPortrait } from './HeroPortrait'
import { MagneticWrap } from './ui/MagneticWrap'
import { PageShell, Reveal, SectionLabel } from './PageShell'
import { BUTTON_OUTLINE, BUTTON_PRIMARY, TransitionLink } from './TransitionLink'
import { CONTACT_INFO, HERO_COPY, NOW_STATUS, PROJECTS, SITE_TITLE } from '../data/portfolioData'
import { useMumbaiClock } from '../hooks/useMumbaiClock'
import { useSiteReady } from '../hooks/useSiteReady'
import { MOTION } from '../types/portfolio'

const HERO_SIZE = 'clamp(2.65rem, 6.2vw, 7rem)'

export function Home(): ReactElement {
  const ready = useSiteReady()
  const clock = useMumbaiClock()
  const [statusIndex, setStatusIndex] = useState<number>(0)

  const activeFocus = NOW_STATUS.items[statusIndex % NOW_STATUS.items.length] ?? NOW_STATUS.label

  const cycleStatus = (): void => {
    if (NOW_STATUS.items.length === 0) {
      return
    }
    setStatusIndex((current) => (current + 1) % NOW_STATUS.items.length)
  }

  const rise = (delay: number): { initial: { y: string }; animate: { y: string }; transition: object } => ({
    initial: { y: '110%' },
    animate: { y: ready ? '0%' : '110%' },
    transition: { duration: 1, ease: MOTION.PAGE_REVEAL_EASE, delay },
  })

  return (
    <PageShell title={SITE_TITLE}>
      <section className="relative flex min-h-[calc(100svh-3rem)] flex-col justify-between gap-4 md:flex-row md:items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[calc(var(--page-gutter)*-1)] right-[calc(var(--page-gutter)*-1)] sm:-right-14 md:-right-16"
        >
          <AmbientGlow className="absolute inset-0" />
        </div>

        <div className="relative z-10 w-full min-w-0 pb-2 pt-4 md:max-w-[60%] md:pb-20 md:pt-0">
          <p className="font-mono text-[11px] tracking-index text-ink-muted">{HERO_COPY.eyebrow.toUpperCase()}</p>

          <h1 aria-label={CONTACT_INFO.name} className="mt-5">
            <span className="block overflow-hidden pb-3 pr-6">
              <motion.span className="block" {...rise(0.05)}>
                <DepthText text="Shashwat" fontSize={HERO_SIZE} />
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-3 pr-6">
              <motion.span className="block" {...rise(0.18)}>
                <DepthText text="Tripathi" fontSize={HERO_SIZE} />
              </motion.span>
            </span>
          </h1>

          <p className="mt-7 max-w-[34rem] font-sans text-lg leading-relaxed text-ink-secondary">{HERO_COPY.intro}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <MagneticWrap>
              <TransitionLink to="/projects" className={BUTTON_PRIMARY} holdKey="hero-work" strength={0.6}>
                {HERO_COPY.primaryCta}
              </TransitionLink>
            </MagneticWrap>
            <MagneticWrap>
              <TransitionLink to="/connect" className={BUTTON_OUTLINE} holdKey="hero-hello" strength={0.6}>
                {HERO_COPY.secondaryCta}
              </TransitionLink>
            </MagneticWrap>
          </div>

          <button
            type="button"
            onClick={cycleStatus}
            data-cursor="link"
            aria-label={'Live status: ' + activeFocus + '. Click to cycle current focus.'}
            className="mt-9 inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 text-left font-mono text-[11px] tracking-[0.06em] text-ink-muted transition-colors duration-200 hover:text-ink"
          >
            <span className="whitespace-nowrap tabular">Mumbai · {clock} IST</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex min-w-0 items-center overflow-hidden font-sans text-[12px] font-normal tracking-normal text-ink-secondary">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={statusIndex}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: MOTION.PAGE_REVEAL_EASE }}
                  aria-live="polite"
                  className="inline-block truncate"
                >
                  {activeFocus}
                </motion.span>
              </AnimatePresence>
            </span>
          </button>
        </div>

        <div className="relative z-[5] -mr-[var(--page-gutter)] flex w-[min(92vw,460px)] self-end sm:-mr-14 md:pointer-events-auto md:absolute md:bottom-0 md:-right-16 md:mr-0 md:w-[clamp(440px,46vw,680px)] lg:w-[clamp(500px,48vw,720px)]">
          <HeroPortrait className="w-full" />
        </div>
      </section>

      <Reveal className="mt-4">
        <CurrentlyBuildingStrip />
      </Reveal>

      <section aria-label="Selected work" className="pt-24">
        <Reveal>
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <SectionLabel index="01" label="Selected work" />
              <h2 className="mt-4 font-display text-[clamp(2.4rem,6vw,5rem)] font-semibold leading-none tracking-tightest">
                Things I've built
              </h2>
            </div>
            <span className="font-mono text-[11px] tracking-index text-ink-muted">
              {String(PROJECTS.length).padStart(2, '0')} PROJECTS
            </span>
          </div>
        </Reveal>

        <Reveal className="mb-10">
          <FlexCarousel className="h-[58vh] min-h-[380px] max-h-[580px] w-full" />
        </Reveal>

        <Reveal className="mt-8">
          <TransitionLink to="/projects" className={BUTTON_OUTLINE}>
            All projects
            <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
          </TransitionLink>
        </Reveal>
      </section>

      <section aria-label="About" className="mt-24 border-t border-line-hairline pt-20">
        <Reveal>
          <div className="grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-end">
            <div>
              <SectionLabel index="02" label="About" />
              <h2 className="mt-4 font-display text-[clamp(2rem,4.6vw,3.6rem)] font-semibold leading-[1.04] tracking-tightest text-balance">
                Curious about how things work, and why they feel right.
              </h2>
            </div>
            <div className="flex flex-col items-start gap-5 md:pb-1">
              <p className="max-w-[34rem] font-sans text-base leading-relaxed text-ink-secondary">
                Computer Engineering student in Mumbai focused on AI and ML fundamentals. I like taking systems apart until they click, then crafting calm, intentional interfaces around them.
              </p>
              <TransitionLink to="/about" className={BUTTON_OUTLINE} holdKey="home-about" strength={0.45}>
                More about me
                <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
              </TransitionLink>
            </div>
          </div>
        </Reveal>
      </section>
    </PageShell>
  )
}