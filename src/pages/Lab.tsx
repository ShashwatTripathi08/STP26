import { useMemo, useState } from 'react'
import type { ReactElement } from 'react'
import { ArrowUpRight, Pause, Play, RefreshCw } from 'lucide-react'
import { PageShell, Reveal, SectionLabel } from '../components/PageShell'
import { BUTTON_OUTLINE, BUTTON_PRIMARY, TransitionLink } from '../components/TransitionLink'
import { DepthText } from '../components/ui/DepthText'
import { EncryptedText } from '../components/ui/EncryptedText'
import { FlexCarousel } from '../components/ui/FlexCarousel'
import { HeatwaveCanvas } from '../components/ui/HeatwaveCanvas'
import { JellyRadio } from '../components/ui/JellyRadio'
import { MagneticWrap } from '../components/ui/MagneticWrap'
import { MorphSlider } from '../components/ui/MorphSlider'
import type { MorphSlide } from '../components/ui/MorphSlider'
import { ReflectiveCard } from '../components/ui/ReflectiveCard'
import { TiltedCard } from '../components/ui/TiltedCard'
import { useTheme } from '../context/ThemeContext'
import { useTransition } from '../context/TransitionContext'
import { CAROUSEL_PLATES, CONTACT_INFO, PROJECTS } from '../data/portfolioData'
import { useFpsCounter } from '../hooks/useFpsCounter'
import { usePointerFine } from '../hooks/usePointerFine'
import type { HeatwaveSource } from '../vendor/Heatwave'

type ViewMode = 'wheel' | 'list' | 'grid'

const VIEW_ITEMS = [
  { value: 'wheel', label: 'Wheel' },
  { value: 'list', label: 'List' },
  { value: 'grid', label: 'Grid' },
]

const HEATWAVE_SOURCES: HeatwaveSource[] = ['bottom', 'center', 'top']
const DEPTH_WORDS: string[] = ['Craft', 'Motion', 'Paper', 'Ink']
const MAGNETIC_STRENGTHS: number[] = [0.2, 0.35, 0.6]

export function Lab(): ReactElement {
  const fps = useFpsCounter(true)
  const pointerFine = usePointerFine()
  const { theme, toggleTheme } = useTheme()
  const { navigateWithCurtain } = useTransition()

  const [viewMode, setViewMode] = useState<ViewMode>('wheel')
  const [heatSource, setHeatSource] = useState<HeatwaveSource>('bottom')
  const [heatStrength, setHeatStrength] = useState<number>(1.05)
  const [heatPaused, setHeatPaused] = useState<boolean>(false)
  const [depthWord, setDepthWord] = useState<string>(DEPTH_WORDS[0])
  const [scrambleKey, setScrambleKey] = useState<number>(0)
  const [magneticStrength, setMagneticStrength] = useState<number>(0.35)
  const [coordsCopied, setCoordsCopied] = useState<boolean>(false)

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

  const handleCopyCoords = (): void => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      void navigator.clipboard.writeText(CONTACT_INFO.coords).catch(() => undefined)
    }
    setCoordsCopied(true)
    window.setTimeout(() => setCoordsCopied(false), 1600)
  }

  return (
    <PageShell title="Lab — Shashwat Tripathi">
      <header className="pb-12 md:pb-16">
        <SectionLabel index="03" label="Lab" />
        <h1 className="mt-5 font-sculpt text-[clamp(3.2rem,12vw,9.5rem)] font-extrabold leading-[0.86] tracking-sculpt">
          Lab
        </h1>
        <p className="mt-6 max-w-2xl font-serif text-[clamp(1.5rem,3vw,2.4rem)] italic leading-snug text-ink-secondary">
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
            <dd className="tabular mt-1.5 font-mono text-sm font-medium text-ink">06 ACTIVE</dd>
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
              ariaLabel="Switch gallery view mode"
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
                        <span className="mt-1 block text-sm text-ink-secondary">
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

      <section aria-label="Heatwave shader" className="mt-20 border-t border-line-hairline pt-12">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel index="03.03" label="HeatwaveCanvas" />
              <h2 className="mt-3 font-display text-[clamp(1.8rem,3.6vw,2.8rem)] font-semibold leading-tight tracking-tightest">
                Monochrome thermal field
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div role="group" aria-label="Heatwave origin" className="flex rounded-full border border-line-hairline p-1">
                {HEATWAVE_SOURCES.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={heatSource === option}
                    onClick={() => setHeatSource(option)}
                    data-cursor="link"
                    className={
                      'rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-index transition-colors ' +
                      (heatSource === option
                        ? 'bg-inverted text-ink-inverted'
                        : 'text-ink-secondary hover:text-ink')
                    }
                  >
                    {option}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setHeatPaused((current) => !current)}
                data-cursor="link"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line-hairline px-3.5 font-mono text-[10px] tracking-index text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
              >
                {heatPaused ? (
                  <>
                    <Play size={11} aria-hidden="true" />
                    RESUME
                  </>
                ) : (
                  <>
                    <Pause size={11} aria-hidden="true" />
                    PAUSE
                  </>
                )}
              </button>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="mt-8">
          <div className="relative h-[340px] w-full overflow-hidden rounded-2xl border border-line-hairline bg-surface">
            <HeatwaveCanvas
              source={heatSource}
              strength={heatStrength}
              paused={heatPaused}
              className="absolute inset-0 h-full w-full"
            />
            <div className="relative z-10 flex h-full flex-col justify-between p-6">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-index text-ink-muted">
                <span>ORIGIN · {heatSource.toUpperCase()}</span>
                <span className="tabular">INTENSITY · {heatStrength.toFixed(2)}X</span>
              </div>
              <div className="flex max-w-sm flex-col gap-2 rounded-xl border border-line-hairline bg-canvas/85 p-4 backdrop-blur-sm">
                <label
                  htmlFor="lab-heatwave-intensity"
                  className="flex items-center justify-between font-mono text-[10px] tracking-index text-ink-muted"
                >
                  <span>INTENSITY</span>
                  <span className="tabular text-ink">{Math.round(heatStrength * 100)}%</span>
                </label>
                <input
                  id="lab-heatwave-intensity"
                  type="range"
                  min={0.4}
                  max={1.8}
                  step={0.05}
                  value={heatStrength}
                  onChange={(event) => setHeatStrength(Number(event.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line-hairline accent-[var(--ink-primary)]"
                />
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section aria-label="Typography experiments" className="mt-20 border-t border-line-hairline pt-12">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel index="03.04" label="DepthText · EncryptedText" />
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
                    'rounded-full border px-3.5 py-1 font-mono text-[10px] uppercase tracking-index transition-colors ' +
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

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="flex min-h-[260px] items-center justify-center overflow-hidden rounded-2xl border border-line-hairline bg-surface/60 p-8">
            <DepthText
              key={depthWord}
              text={depthWord}
              fontSize="clamp(3.6rem, 11vw, 7.6rem)"
            />
          </div>

          <div className="flex flex-col justify-between gap-8 rounded-2xl border border-line-hairline bg-surface/60 p-6 sm:p-8">
            <div>
              <p className="font-mono text-[10px] tracking-index text-ink-muted">
                HOVER OR RE-RUN DECODE
              </p>
              <div className="mt-5 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl">
                <EncryptedText
                  key={scrambleKey}
                  text="Quiet details make interfaces feel alive."
                  trigger="mount"
                  revealDelayMs={40}
                  flipDelayMs={38}
                  encryptedClassName="text-ink-muted/60"
                />
              </div>
            </div>
            <div>
              <button
                type="button"
                onClick={() => setScrambleKey((current) => current + 1)}
                data-cursor="link"
                className={BUTTON_OUTLINE + ' h-10 px-4 text-[11px]'}
              >
                <RefreshCw size={12} aria-hidden="true" />
                Scramble again
              </button>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Tactile surfaces" className="mt-20 border-t border-line-hairline pt-12">
        <Reveal>
          <SectionLabel index="03.05" label="TiltedCard · ReflectiveCard" />
          <h2 className="mt-3 font-display text-[clamp(1.8rem,3.6vw,2.8rem)] font-semibold leading-tight tracking-tightest">
            Tilt &amp; metallic sheen
          </h2>
        </Reveal>

        <div className="mt-8 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
          <Reveal>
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

      <section aria-label="Magnetic wrap test" className="mt-20 border-t border-line-hairline pt-12">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel index="03.06" label="MagneticWrap" />
              <h2 className="mt-3 font-display text-[clamp(1.8rem,3.6vw,2.8rem)] font-semibold leading-tight tracking-tightest">
                Pointer attraction
              </h2>
            </div>
            <div role="group" aria-label="Magnetic strength" className="flex rounded-full border border-line-hairline p-1">
              {MAGNETIC_STRENGTHS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={magneticStrength === value}
                  onClick={() => setMagneticStrength(value)}
                  data-cursor="link"
                  className={
                    'tabular rounded-full px-3 py-1 font-mono text-[10px] tracking-index transition-colors ' +
                    (magneticStrength === value
                      ? 'bg-inverted text-ink-inverted'
                      : 'text-ink-secondary hover:text-ink')
                  }
                >
                  {value.toFixed(2)}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-line-hairline bg-surface/50 px-6 py-14 sm:gap-10">
          <MagneticWrap strength={magneticStrength}>
            <button
              type="button"
              onClick={toggleTheme}
              data-cursor="link"
              className={BUTTON_PRIMARY}
            >
              Flip to {theme === 'paper' ? 'ink' : 'paper'}
            </button>
          </MagneticWrap>
          <MagneticWrap strength={magneticStrength}>
            <button
              type="button"
              onClick={handleCopyCoords}
              data-cursor="link"
              className={BUTTON_OUTLINE}
            >
              {coordsCopied ? 'Coords copied' : 'Copy coords'}
            </button>
          </MagneticWrap>
          <MagneticWrap strength={magneticStrength}>
            <TransitionLink to="/connect" className={BUTTON_OUTLINE} holdKey="lab-connect">
              Write a note
            </TransitionLink>
          </MagneticWrap>
        </div>
      </section>
    </PageShell>
  )
}

export default Lab
