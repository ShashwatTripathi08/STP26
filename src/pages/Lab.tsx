import { useMemo, useState } from 'react'
import type { ReactElement } from 'react'
import { ArrowUpRight, RefreshCw } from 'lucide-react'
import { PageShell, Reveal, SectionLabel } from '../components/PageShell'
import { BUTTON_OUTLINE, TransitionLink } from '../components/TransitionLink'
import { DepthText } from '../components/ui/DepthText'
import { EncryptedText } from '../components/ui/EncryptedText'
import { FlexCarousel } from '../components/ui/FlexCarousel'
import { JellyRadio } from '../components/ui/JellyRadio'
import { MorphSlider } from '../components/ui/MorphSlider'
import type { MorphSlide } from '../components/ui/MorphSlider'
import { ReflectiveCard } from '../components/ui/ReflectiveCard'
import { TiltedCard } from '../components/ui/TiltedCard'
import { useTheme } from '../context/ThemeContext'
import { useTransition } from '../context/TransitionContext'
import { CAROUSEL_PLATES, CONTACT_INFO, PROJECTS } from '../data/portfolioData'
import { useFpsCounter } from '../hooks/useFpsCounter'
import { usePointerFine } from '../hooks/usePointerFine'

type ViewMode = 'wheel' | 'list' | 'grid'

const VIEW_ITEMS = [
  { value: 'wheel', label: 'Wheel' },
  { value: 'list', label: 'List' },
  { value: 'grid', label: 'Grid' },
]

const DEPTH_WORDS: string[] = ['Craft', 'Motion', 'Paper', 'Ink']

export function Lab(): ReactElement {
  const fps = useFpsCounter(true)
  const pointerFine = usePointerFine()
  const { theme } = useTheme()
  const { navigateWithCurtain } = useTransition()

  const [viewMode, setViewMode] = useState<ViewMode>('wheel')
  const [depthWord, setDepthWord] = useState<string>(DEPTH_WORDS[0])
  const [scrambleKey, setScrambleKey] = useState<number>(0)

  const morphSlides = useMemo<MorphSlide[]>(
    () =>
      CAROUSEL_PLATES.map((plate) => ({
        src: plate.imageSrc,
        caption: `${plate.index} · ${plate.title} — ${plate.caption}`,
        spec: {
          index: plate.index,
          title: plate.title,
          caption: plate.caption,
          accent: plate.accent,
          tone: plate.tone,
        },
      })),
    [],
  )

  return (
    <PageShell title="Lab — Shashwat Tripathi">
      <header className="pb-12 md:pb-14">
        <SectionLabel index="03" label="Lab" />
        <h1 className="mt-4 font-sculpt text-[clamp(3.2rem,11.5vw,9.5rem)] font-extrabold leading-[0.86] tracking-sculpt">
          Lab
        </h1>
        <p className="mt-5 max-w-2xl font-sans text-base leading-relaxed text-ink-secondary md:text-lg">
          A quiet room for interactive experiments — shaders, springs, sliders and tactile UI pieces
          kept off the main floor so the rest of the site can breathe.
        </p>

        <dl className="mt-10 grid grid-cols-2 border-y border-line-hairline sm:grid-cols-4">
          <div className="border-b border-r border-line-hairline p-4 sm:border-b-0">
            <dt className="font-mono text-[10px] tracking-index text-ink-muted">FRAME RATE</dt>
            <dd className="tabular mt-1.5 font-mono text-sm font-medium text-ink">
              {fps > 0 ? `${fps} FPS` : '-- FPS'}
            </dd>
          </div>
          <div className="border-b border-line-hairline p-4 sm:border-b-0 sm:border-r">
            <dt className="font-mono text-[10px] tracking-index text-ink-muted">THEME</dt>
            <dd className="mt-1.5 font-mono text-sm font-medium uppercase text-ink">{theme}</dd>
          </div>
          <div className="border-r border-line-hairline p-4">
            <dt className="font-mono text-[10px] tracking-index text-ink-muted">INPUT</dt>
            <dd className="mt-1.5 font-mono text-sm font-medium text-ink">
              {pointerFine ? 'FINE POINTER' : 'TOUCH'}
            </dd>
          </div>
          <div className="p-4">
            <dt className="font-mono text-[10px] tracking-index text-ink-muted">MODULES</dt>
            <dd className="tabular mt-1.5 font-mono text-sm font-medium text-ink">04 ACTIVE</dd>
          </div>
        </dl>
      </header>

      <section aria-label="View mode switcher" className="border-t border-line-hairline pt-12">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel index="03.01" label="JellyRadio · FlexCarousel" />
              <h2 className="mt-3 font-display text-[clamp(1.8rem,3.6vw,2.8rem)] font-semibold leading-tight tracking-tightest">
                Switch how the plates sit
              </h2>
            </div>
            <JellyRadio
              items={VIEW_ITEMS}
              value={viewMode}
              onChange={(next) => {
                if (next === 'wheel' || next === 'list' || next === 'grid') {
                  setViewMode(next)
                }
              }}
              ariaLabel="Switch view mode"
              size="md"
            />
          </div>
        </Reveal>

        <div className="mt-8">
          {viewMode === 'wheel' ? (
            <div className="overflow-hidden rounded-2xl border border-line-hairline bg-surface/50 p-3 sm:p-5">
              <FlexCarousel
                plates={CAROUSEL_PLATES}
                className="h-[58vh] min-h-[380px] max-h-[560px] w-full"
              />
            </div>
          ) : null}

          {viewMode === 'list' ? (
            <ul className="divide-y divide-line-hairline border-y border-line-hairline">
              {PROJECTS.map((project) => (
                <li key={project.slug}>
                  <TransitionLink
                    to={'/projects/' + project.slug}
                    cursor="view"
                    className="group flex flex-wrap items-center justify-between gap-4 py-6 transition-colors hover:bg-surface/60 sm:px-4"
                  >
                    <div className="flex min-w-0 items-baseline gap-5">
                      <span className="tabular font-mono text-xs tracking-index text-ink-muted">
                        {project.index}
                      </span>
                      <div className="min-w-0">
                        <span className="block font-display text-2xl font-semibold tracking-tightest text-ink">
                          {project.shortTitle}
                        </span>
                        <span className="mt-1 block font-sans text-sm text-ink-secondary">
                          {project.tagline}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        className="rounded-full px-3 py-1 font-mono text-[10px] tracking-index text-ink"
                        style={{ backgroundColor: project.accentSoft }}
                      >
                        {project.category.toUpperCase()}
                      </span>
                      <ArrowUpRight
                        size={16}
                        aria-hidden="true"
                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </div>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          ) : null}

          {viewMode === 'grid' ? (
            <div className="grid gap-6 md:grid-cols-2">
              {PROJECTS.map((project) => (
                <TiltedCard
                  key={project.slug}
                  index={project.index}
                  title={project.shortTitle}
                  caption={project.category}
                  accent={project.accent}
                  imageSrc={project.imageSrc}
                  height={320}
                  onClick={() => navigateWithCurtain('/projects/' + project.slug)}
                />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section aria-label="Morph slider" className="mt-20 border-t border-line-hairline pt-12">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionLabel index="03.02" label="MorphSlider" />
              <h2 className="mt-3 font-display text-[clamp(1.8rem,3.6vw,2.8rem)] font-semibold leading-tight tracking-tightest">
                Liquid transition deck
              </h2>
            </div>
            <p className="font-mono text-[10px] tracking-index text-ink-muted">
              DRAG OR USE CONTROLS
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.08} className="mt-8">
          <div className="overflow-hidden rounded-2xl border border-line-hairline bg-canvas-deep">
            <MorphSlider
              slides={morphSlides}
              className="h-[52vh] min-h-[300px] max-h-[500px] w-full"
            />
          </div>
        </Reveal>
      </section>

      <section aria-label="Typography experiments" className="mt-20 border-t border-line-hairline pt-12">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel index="03.03" label="DepthText · EncryptedText" />
              <h2 className="mt-3 font-display text-[clamp(1.8rem,3.6vw,2.8rem)] font-semibold leading-tight tracking-tightest">
                Layered &amp; decoded type
              </h2>
            </div>
            <div role="group" aria-label="Choose display word" className="flex flex-wrap gap-2">
              {DEPTH_WORDS.map((word) => (
                <button
                  key={word}
                  type="button"
                  aria-pressed={depthWord === word}
                  onClick={() => setDepthWord(word)}
                  data-cursor="link"
                  className={
                    'rounded-full border px-3.5 py-1 font-sans text-xs font-medium transition-colors ' +
                    (depthWord === word
                      ? 'border-line-strong bg-inverted text-ink-inverted'
                      : 'border-line-hairline text-ink-secondary hover:border-line-strong hover:text-ink')
                  }
                >
                  {word}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="flex min-h-[260px] min-w-0 items-center justify-center overflow-hidden rounded-2xl border border-line-hairline bg-surface/60 px-6 py-10 sm:px-10">
            <DepthText
              key={depthWord}
              text={depthWord}
              fontSize="clamp(2.4rem, 5.4vw, 5.2rem)"
              className="max-w-full"
            />
          </div>

          <div className="flex min-w-0 flex-col justify-between gap-8 overflow-hidden rounded-2xl border border-line-hairline bg-surface/60 p-6 sm:p-8">
            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-index text-ink-muted">
                HOVER OR RE-RUN DECODE
              </p>
              <div className="mt-5 min-w-0 font-display text-2xl font-semibold leading-snug text-ink sm:text-[1.75rem]">
                <EncryptedText
                  key={scrambleKey}
                  text="Quiet details make interfaces feel alive."
                  trigger="mount"
                  revealDelayMs={40}
                  flipDelayMs={38}
                  nowrap={false}
                  encryptedClassName="text-ink-muted/60"
                />
              </div>
            </div>
            <div>
              <button
                type="button"
                onClick={() => setScrambleKey((current) => current + 1)}
                data-cursor="link"
                className={BUTTON_OUTLINE + ' h-10 px-4 text-[13px]'}
              >
                <RefreshCw size={13} aria-hidden="true" />
                Scramble again
              </button>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Tactile surfaces" className="mt-20 border-t border-line-hairline pt-12">
        <Reveal>
          <SectionLabel index="03.04" label="TiltedCard · ReflectiveCard" />
          <h2 className="mt-3 font-display text-[clamp(1.8rem,3.6vw,2.8rem)] font-semibold leading-tight tracking-tightest">
            Tilt &amp; metallic sheen
          </h2>
        </Reveal>

        <div className="mt-8 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
          <Reveal className="min-w-0">
            <TiltedCard
              index={CAROUSEL_PLATES[1].index}
              title={CAROUSEL_PLATES[1].title}
              caption={CAROUSEL_PLATES[1].caption}
              accent={CAROUSEL_PLATES[1].accent}
              imageSrc={CAROUSEL_PLATES[1].imageSrc}
              height={400}
              onClick={() => {
                const slug = CAROUSEL_PLATES[1].projectSlug
                if (slug) {
                  navigateWithCurtain('/projects/' + slug)
                }
              }}
            />
          </Reveal>

          <Reveal delay={0.1} className="flex justify-center">
            <ReflectiveCard
              name={CONTACT_INFO.name}
              role="Computer Engineering · AI & ML"
              badge="Lab Pass"
              status="Interactive"
              idLabel="Based in"
              idValue="Mumbai, India"
              width={290}
              height={400}
            />
          </Reveal>
        </div>
      </section>
    </PageShell>
  )
}

export default Lab
