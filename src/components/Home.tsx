import type { ReactElement } from 'react'
import { motion } from 'framer-motion'
import { BolKhataPreview } from './BolKhataPreview'
import { CurrentlyBuildingStrip } from './CurrentlyBuildingStrip'
import { DepthText } from './ui/DepthText'
import { EncryptedText } from './ui/EncryptedText'
import { HeatwaveCanvas } from './ui/HeatwaveCanvas'
import { HeisenbugShowcase } from './HeisenbugShowcase'
import { HeroPortrait } from './HeroPortrait'
import { HoverStrip } from './HoverStrip'
import { MagneticWrap } from './ui/MagneticWrap'
import { PageShell, Reveal, SectionLabel } from './PageShell'
import { BUTTON_OUTLINE, BUTTON_PRIMARY, TransitionLink } from './TransitionLink'
import { CONTACT_INFO, HERO_COPY, PROJECTS, SITE_TITLE } from '../data/portfolioData'
import { useMumbaiClock } from '../hooks/useMumbaiClock'
import { useSiteReady } from '../hooks/useSiteReady'
import { MOTION } from '../types/portfolio'

const HERO_SIZE = 'clamp(2.15rem, 5.6vw, 6.2rem)'

export function Home(): ReactElement {
  const ready = useSiteReady()
  const clock = useMumbaiClock()

  const rise = (delay: number): { initial: { y: string }; animate: { y: string }; transition: object } => ({
    initial: { y: '110%' },
    animate: { y: ready ? '0%' : '110%' },
    transition: { duration: 1, ease: MOTION.PAGE_REVEAL_EASE, delay },
  })

  return (
    <PageShell title={SITE_TITLE}>
      <section className="relative grid min-h-[calc(100svh-6rem)] items-end gap-6 md:grid-cols-[1.22fr_0.78fr]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 md:[mask-image:linear-gradient(to_right,black_0%,black_46%,transparent_66%)] md:[-webkit-mask-image:linear-gradient(to_right,black_0%,black_46%,transparent_66%)]"
          style={{ left: 'calc(var(--page-gutter) * -1)', right: 'calc(var(--page-gutter) * -1)' }}
        >
          <HeatwaveCanvas className="absolute inset-0" strength={0.9} />
        </div>

        <div className="relative z-10 min-w-0 self-center pb-6 md:pb-16">
          <p className="font-mono text-[11px] tracking-index text-ink-muted">{HERO_COPY.eyebrow.toUpperCase()}</p>

          <h1 aria-label={CONTACT_INFO.name} className="mt-6">
            <span className="block overflow-hidden pb-3 pr-4">
              <motion.span className="block" {...rise(0.05)}>
                <DepthText text="Shashwat" fontSize={HERO_SIZE} />
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-3 pr-4">
              <motion.span className="block" {...rise(0.18)}>
                <DepthText text="Tripathi" fontSize={HERO_SIZE} />
              </motion.span>
            </span>
          </h1>

          <div className="mt-8 max-w-none">
            <EncryptedText
              key={ready ? 'ready' : 'waiting'}
              text={HERO_COPY.role}
              trigger={ready ? 'mount' : 'hover'}
              startDelayMs={500}
              className="font-mono text-[12px] uppercase tracking-index text-ink md:whitespace-nowrap"
              encryptedClassName="text-ink-muted"
            />
            <p className="mt-4 max-w-[34rem] text-lg leading-relaxed text-ink-secondary">{HERO_COPY.intro}</p>
          </div>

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

          <p className="mt-10 font-mono text-[10px] tracking-index tabular text-ink-muted">
            MUMBAI · {clock} · {CONTACT_INFO.coords}
          </p>
        </div>

        <div className="relative z-10 flex w-full min-w-0 justify-end self-end">
          <HeroPortrait className="w-full max-w-[560px]" />
        </div>
      </section>

      <Reveal className="mt-4">
        <CurrentlyBuildingStrip />
      </Reveal>

      <section aria-label="Selected work" className="pt-28">
        <Reveal>
          <div className="mb-10 flex items-end justify-between gap-6">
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
        <HoverStrip />
        <Reveal className="mt-8">
          <TransitionLink to="/projects" className={BUTTON_OUTLINE}>
            All projects
          </TransitionLink>
        </Reveal>
      </section>

      <BolKhataPreview />
      <HeisenbugShowcase />
    </PageShell>
  )
}