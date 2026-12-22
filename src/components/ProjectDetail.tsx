import { useEffect, useMemo, useState } from 'react'
import type { ReactElement } from 'react'
import { useParams } from 'react-router-dom'
import { BolKhataPreview } from './BolKhataPreview'
import { HeisenbugShowcase } from './HeisenbugShowcase'
import { PageShell, Reveal, SectionLabel } from './PageShell'
import { MorphSlider } from './ui/MorphSlider'
import type { MorphSlide } from './ui/MorphSlider'
import { TiltedCard } from './ui/TiltedCard'
import { BUTTON_OUTLINE, BUTTON_PRIMARY, ExternalLink, TransitionLink } from './TransitionLink'
import { PROJECTS, getProjectBySlug } from '../data/portfolioData'
import { useTransition } from '../context/TransitionContext'

export function ProjectDetail(): ReactElement {
  const { slug } = useParams<{ slug: string }>()
  const { navigateWithCurtain } = useTransition()
  const project = slug ? getProjectBySlug(slug) : undefined
  const [deckIndex, setDeckIndex] = useState<number>(0)

  useEffect(() => {
    setDeckIndex(0)
  }, [slug])

  const otherProjects = useMemo(() => {
    if (!project) return []
    const position = PROJECTS.findIndex((item) => item.slug === project.slug)
    const rotated = []
    for (let offset = 1; offset < PROJECTS.length; offset += 1) {
      rotated.push(PROJECTS[(position + offset) % PROJECTS.length])
    }
    return rotated
  }, [project])

  const nextSlides = useMemo<MorphSlide[]>(
    () =>
      otherProjects.map((item) => ({
        src: item.imageSrc,
        caption: `${item.index} · ${item.shortTitle} — ${item.category}`,
        spec: {
          index: item.index,
          title: item.shortTitle,
          caption: item.category,
          accent: item.accent,
          tone: 'accent',
        },
      })),
    [otherProjects],
  )

  if (!project) {
    return (
      <PageShell title="Project not found — Shashwat Tripathi">
        <SectionLabel index="404" label="Not found" />
        <h1 className="mt-4 font-sculpt text-[clamp(3rem,10vw,8rem)] font-extrabold leading-[0.9] tracking-sculpt">
          Nothing here
        </h1>
        <p className="mt-6 max-w-md font-sans text-lg text-ink-secondary">
          That project does not exist. Try the full list.
        </p>
        <div className="mt-8">
          <TransitionLink to="/projects" className={BUTTON_PRIMARY}>
            All projects
          </TransitionLink>
        </div>
      </PageShell>
    )
  }

  const meta: { label: string; value: string }[] = [
    { label: 'Role', value: project.role },
    { label: 'Year', value: project.year },
    { label: 'Status', value: project.status },
    { label: 'Main language', value: project.primaryLanguage },
  ]

  const activeDeckProject = otherProjects[deckIndex] ?? otherProjects[0]

  return (
    <PageShell title={project.title + ' — Shashwat Tripathi'}>
      <header>
        <Reveal>
          <TiltedCard
            index={project.index}
            title={project.title}
            caption={project.category}
            accent={project.accent}
            imageSrc={project.imageSrc}
            height={380}
            onClick={
              project.liveUrl ? () => window.open(project.liveUrl ?? '', '_blank', 'noopener,noreferrer') : undefined
            }
          />
        </Reveal>

        <div className="mt-8 md:mt-10">
          <SectionLabel
            index={'N°' + project.index + ' / ' + String(PROJECTS.length).padStart(2, '0')}
            label={project.category}
          />
          <h1 className="mt-3 font-sculpt text-[clamp(2.4rem,7.2vw,5.8rem)] font-extrabold leading-[0.92] tracking-sculpt">
            {project.title}
          </h1>
          <p className="mt-4 max-w-2xl font-sans text-lg leading-relaxed text-ink-secondary md:text-xl">
            {project.tagline}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {project.liveUrl ? (
              <ExternalLink href={project.liveUrl} className={BUTTON_PRIMARY}>
                Visit the live site
              </ExternalLink>
            ) : null}
            <ExternalLink href={project.repoUrl} className={BUTTON_OUTLINE}>
              View the code
            </ExternalLink>
          </div>
        </div>
      </header>

      <dl className="mt-10 grid grid-cols-2 border-y border-line-hairline md:mt-12 md:grid-cols-4">
        {meta.map((item) => (
          <div key={item.label} className="border-line-hairline p-4 md:border-l md:p-5 md:first:border-l-0">
            <dt className="font-mono text-[10px] tracking-index text-ink-muted">{item.label.toUpperCase()}</dt>
            <dd className="mt-1.5 font-sans text-base font-semibold text-ink md:text-lg">{item.value}</dd>
          </div>
        ))}
      </dl>

      <section className="grid gap-10 pt-20 md:grid-cols-[14rem_1fr] md:pt-24">
        <SectionLabel index="01" label="The story" className="md:pt-2" />
        <div className="max-w-2xl space-y-5 font-sans text-base leading-relaxed text-ink-secondary md:text-lg">
          {project.story.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section className="grid gap-10 pt-20 md:grid-cols-[14rem_1fr] md:pt-24">
        <SectionLabel index="02" label="What stands out" className="md:pt-2" />
        <ul className="max-w-2xl divide-y divide-line-hairline border-y border-line-hairline">
          {project.highlights.map((highlight) => (
            <li key={highlight} className="flex gap-4 py-4">
              <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: project.accent }} />
              <span className="font-sans text-base md:text-lg">{highlight}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="pt-20 md:pt-24">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-line-hairline bg-line-hairline sm:grid-cols-3">
          {project.metrics.map((metric) => (
            <div key={metric.label} className="bg-canvas p-8">
              <p className="font-sculpt text-[clamp(3rem,7vw,5.5rem)] font-extrabold leading-none tracking-sculpt">
                {metric.value}
              </p>
              <p className="mt-3 font-mono text-[11px] tracking-index text-ink-muted">{metric.label.toUpperCase()}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-10 pt-20 md:grid-cols-[14rem_1fr] md:pt-24">
        <SectionLabel index="03" label="Built with" className="md:pt-2" />
        <ul className="flex flex-wrap gap-2">
          {project.stack.map((item) => (
            <li
              key={item}
              className="rounded-full border border-line-hairline px-4 py-1.5 font-sans text-[13px] font-medium text-ink-secondary"
            >
              {item}
            </li>
          ))}
        </ul>
      </section>

      {project.slug === 'bol-khata' ? <BolKhataPreview showLink={false} /> : null}
      {project.slug === 'heisenbug-ai' ? <HeisenbugShowcase showLink={false} /> : null}

      {activeDeckProject ? (
        <section className="mt-20 border-t border-line-hairline pt-12 md:mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionLabel index="NEXT" label="Next project" />
              <h2 className="mt-3 font-display text-[clamp(1.8rem,4vw,3rem)] font-semibold leading-tight tracking-tightest">
                {activeDeckProject.shortTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateWithCurtain('/projects/' + activeDeckProject.slug)}
              data-cursor="link"
              className={BUTTON_PRIMARY}
            >
              Open {activeDeckProject.shortTitle} →
            </button>
          </div>

          <Reveal delay={0.06} className="mt-8">
            <div className="overflow-hidden rounded-2xl border border-line-hairline bg-canvas-deep">
              <MorphSlider
                key={project.slug}
                slides={nextSlides}
                initialIndex={0}
                transition="melt"
                radius={14}
                onIndexChange={setDeckIndex}
                onSelect={(selectedIndex) => {
                  const chosen = otherProjects[selectedIndex]
                  if (chosen) {
                    navigateWithCurtain('/projects/' + chosen.slug)
                  }
                }}
                className="h-[46vh] min-h-[280px] max-h-[440px] w-full"
              />
            </div>
          </Reveal>
        </section>
      ) : null}
    </PageShell>
  )
}