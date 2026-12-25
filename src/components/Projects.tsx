import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { PageShell, Reveal, SectionLabel } from './PageShell'
import { JellyRadio } from './ui/JellyRadio'
import { TiltedCard } from './ui/TiltedCard'
import { ExternalLink, TransitionLink } from './TransitionLink'
import { useTheme } from '../context/ThemeContext'
import { useTransition } from '../context/TransitionContext'
import { PROJECTS } from '../data/portfolioData'
import { isLightColor, resolveCssColor, useImageStatus } from '../lib/imageTools'
import type { ProjectItem } from '../types/portfolio'

type ViewMode = 'grid' | 'list'

const COUNT_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']

const VIEW_ITEMS = [
  { value: 'grid', label: 'Grid' },
  { value: 'list', label: 'List' },
]

interface ProjectListRowProps {
  project: ProjectItem
}

function ProjectListRow({ project }: ProjectListRowProps): ReactElement {
  const { theme } = useTheme()
  const status = useImageStatus(project.imageSrc)
  const ready = status === 'ready' && project.imageSrc !== null
  const rowRef = useRef<HTMLDivElement>(null)
  const spotRef = useRef<HTMLSpanElement>(null)
  const canSpotlightRef = useRef<boolean>(false)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    canSpotlightRef.current = fine && !reduced
  }, [])

  const updateSpotlight = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (!canSpotlightRef.current || (event.pointerType !== 'mouse' && event.pointerType !== 'pen')) {
      return
    }
    const row = rowRef.current
    const spot = spotRef.current
    if (!row || !spot) {
      return
    }
    const rect = row.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    spot.style.setProperty('--row-spot-x', `${x.toFixed(1)}px`)
    spot.style.setProperty('--row-spot-y', `${y.toFixed(1)}px`)
    spot.style.opacity = '1'
  }

  const hideSpotlight = (): void => {
    const spot = spotRef.current
    if (spot) {
      spot.style.opacity = '0'
    }
  }

  const fallbackBg = resolveCssColor(project.accent)
  const fallbackFg = isLightColor(fallbackBg) ? '#1E1E1E' : '#E8E8E6'

  return (
    <div
      ref={rowRef}
      onPointerEnter={updateSpotlight}
      onPointerMove={updateSpotlight}
      onPointerLeave={hideSpotlight}
      className="group relative flex flex-col gap-4 overflow-hidden py-6 transition-colors sm:flex-row sm:items-center sm:justify-between sm:px-4 md:py-7"
    >
      <span
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out"
        style={{
          background:
            theme === 'ink'
              ? 'radial-gradient(360px circle at var(--row-spot-x, 50%) var(--row-spot-y, 50%), rgba(232, 232, 230, 0.08), rgba(232, 232, 230, 0.025) 45%, transparent 75%)'
              : 'radial-gradient(360px circle at var(--row-spot-x, 50%) var(--row-spot-y, 50%), rgba(30, 30, 30, 0.06), rgba(30, 30, 30, 0.02) 45%, transparent 75%)',
        }}
      />

      <TransitionLink
        to={'/projects/' + project.slug}
        cursor="view"
        className="relative z-[1] flex min-w-0 flex-1 items-center gap-4 md:gap-6"
      >
        <span className="tabular hidden shrink-0 font-mono text-xs tracking-index text-ink-muted sm:inline">
          {project.index}
        </span>

        <div className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-md border border-line-hairline bg-surface sm:w-28 md:w-32">
          {ready && project.imageSrc ? (
            <img
              src={project.imageSrc}
              alt={project.title}
              draggable={false}
              decoding="async"
              className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center font-sculpt text-xl font-extrabold tracking-sculpt"
              style={{ backgroundColor: fallbackBg, color: fallbackFg }}
            >
              {project.index}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <span className="block font-display text-xl font-semibold leading-tight tracking-tightest text-ink transition-transform duration-300 group-hover:translate-x-1 sm:text-2xl md:text-3xl">
            {project.title}
          </span>
          <span className="mt-1.5 block max-w-xl font-sans text-sm leading-relaxed text-ink-secondary md:text-[15px]">
            {project.tagline}
          </span>
        </div>
      </TransitionLink>

      <div className="relative z-[1] flex shrink-0 flex-wrap items-center gap-4 sm:pl-0">
        <span className="font-sans text-xs font-medium tracking-[-0.01em] text-ink-secondary">
          {project.category}
        </span>
        <span className="tabular font-mono text-[11px] tracking-index text-ink-muted">
          {project.year}
        </span>
        <TransitionLink
          to={'/projects/' + project.slug}
          cursor="view"
          ariaLabel={'Open ' + project.title}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line-hairline text-ink transition-all duration-200 group-hover:border-line-strong group-hover:bg-inverted group-hover:text-ink-inverted"
        >
          <ArrowUpRight size={15} aria-hidden="true" />
        </TransitionLink>
      </div>
    </div>
  )
}

export function Projects(): ReactElement {
  const { navigateWithCurtain } = useTransition()
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const countWord = COUNT_WORDS[PROJECTS.length] ?? String(PROJECTS.length)
  const countNoun = PROJECTS.length === 1 ? 'build' : 'builds'

  return (
    <PageShell title="Projects — Shashwat Tripathi">
      <header className="flex flex-wrap items-end justify-between gap-6 pb-12 md:pb-14">
        <div className="min-w-0">
          <SectionLabel index="02" label="Projects" />
          <h1 className="mt-4 font-sculpt text-[clamp(3.2rem,11.5vw,9.6rem)] font-extrabold leading-[0.86] tracking-sculpt">
            Projects
          </h1>
          <p className="mt-5 max-w-md font-sans text-base leading-relaxed text-ink-secondary md:text-lg">
            {countWord} {countNoun} so far. Each one taught me something I did not know when I started it.
          </p>
        </div>

        <JellyRadio
          items={VIEW_ITEMS}
          value={viewMode}
          onChange={(next) => {
            if (next === 'grid' || next === 'list') {
              setViewMode(next)
            }
          }}
          ariaLabel="Switch projects view mode"
          size="md"
        />
      </header>

      {viewMode === 'grid' ? (
        <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
          {PROJECTS.map((project, index) => (
            <Reveal key={project.slug} delay={(index % 2) * 0.08}>
              <article className="min-w-0">
                <TiltedCard
                  index={project.index}
                  title={project.title}
                  caption={project.category}
                  accent={project.accent}
                  imageSrc={project.imageSrc}
                  height={352}
                  onClick={() => navigateWithCurtain('/projects/' + project.slug)}
                />
                <div className="mt-5 flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-2xl font-semibold leading-tight tracking-tightest text-ink">
                    <TransitionLink
                      to={'/projects/' + project.slug}
                      className="transition-opacity hover:opacity-75"
                      cursor="view"
                    >
                      {project.title}
                    </TransitionLink>
                  </h2>
                  <span className="tabular shrink-0 font-mono text-[11px] tracking-index text-ink-muted">
                    {project.year}
                  </span>
                </div>
                <p className="mt-2 max-w-md font-sans text-[15px] leading-relaxed text-ink-secondary">
                  {project.tagline}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 font-sans text-[13px] font-medium tracking-[-0.01em] text-ink">
                  <TransitionLink
                    to={'/projects/' + project.slug}
                    className="underline decoration-line-strong underline-offset-4 transition-opacity hover:opacity-70"
                    cursor="view"
                  >
                    Case study
                  </TransitionLink>
                  <ExternalLink
                    href={project.repoUrl}
                    className="inline-flex items-center gap-1 text-ink-secondary transition-colors hover:text-ink"
                  >
                    GitHub
                  </ExternalLink>
                  {project.liveUrl ? (
                    <ExternalLink
                      href={project.liveUrl}
                      className="inline-flex items-center gap-1 text-ink-secondary transition-colors hover:text-ink"
                    >
                      Live site
                    </ExternalLink>
                  ) : null}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      ) : (
        <ul className="divide-y divide-line-hairline border-y border-line-hairline">
          {PROJECTS.map((project, index) => (
            <Reveal key={project.slug} delay={index * 0.04}>
              <li>
                <ProjectListRow project={project} />
              </li>
            </Reveal>
          ))}
        </ul>
      )}
    </PageShell>
  )
}