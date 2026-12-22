import type { ReactElement } from 'react'
import { useParams } from 'react-router-dom'
import { BolKhataPreview } from './BolKhataPreview'
import { HeisenbugShowcase } from './HeisenbugShowcase'
import { MagneticWrap } from './ui/MagneticWrap'
import { PageShell, Reveal, SectionLabel } from './PageShell'
import { TiltedCard } from './ui/TiltedCard'
import { BUTTON_OUTLINE, BUTTON_PRIMARY, ExternalLink, TransitionLink } from './TransitionLink'
import { PROJECTS, getProjectBySlug } from '../data/portfolioData'
import { useTransition } from '../context/TransitionContext'

export function ProjectDetail(): ReactElement {
  const { slug } = useParams<{ slug: string }>()
  const { navigateWithCurtain } = useTransition()
  const project = slug ? getProjectBySlug(slug) : undefined

  if (!project) {
    return (
      <PageShell title="Project not found — Shashwat Tripathi">
        <SectionLabel index="404" label="Not found" />
        <h1 className="mt-4 font-sculpt text-[clamp(3rem,10vw,8rem)] font-extrabold leading-[0.9] tracking-sculpt">
          Nothing here
        </h1>
        <p className="mt-6 max-w-md text-lg text-ink-secondary">That project does not exist. Try the full list.</p>
        <div className="mt-8">
          <TransitionLink to="/projects" className={BUTTON_PRIMARY}>
            All projects
          </TransitionLink>
        </div>
      </PageShell>
    )
  }

  const position = PROJECTS.findIndex((item) => item.slug === project.slug)
  const next = PROJECTS[(position + 1) % PROJECTS.length]
  const meta: { label: string; value: string }[] = [
    { label: 'Role', value: project.role },
    { label: 'Year', value: project.year },
    { label: 'Status', value: project.status },
    { label: 'Main language', value: project.primaryLanguage },
  ]

  return (
    <PageShell title={project.title + ' — Shashwat Tripathi'}>
      <header>
        <SectionLabel
          index={'N°' + project.index + ' / ' + String(PROJECTS.length).padStart(2, '0')}
          label={project.category}
        />
        <h1 className="mt-5 font-sculpt text-[clamp(2.8rem,10vw,9rem)] font-extrabold leading-[0.9] tracking-sculpt">
          {project.title}
        </h1>
        <p className="mt-6 max-w-2xl font-serif text-[clamp(1.4rem,2.6vw,2.2rem)] italic leading-snug text-ink-secondary">
          {project.tagline}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {project.liveUrl ? (
            <ExternalLink href={project.liveUrl} className={BUTTON_PRIMARY}>
              Visit the live site
            </ExternalLink>
          ) : null}
          <ExternalLink href={project.repoUrl} className={BUTTON_OUTLINE}>
            View the code
          </ExternalLink>
        </div>
      </header>

      <dl className="mt-14 grid grid-cols-2 border-y border-line-hairline md:grid-cols-4">
        {meta.map((item) => (
          <div key={item.label} className="border-line-hairline p-5 md:border-l md:first:border-l-0">
            <dt className="font-mono text-[10px] tracking-index text-ink-muted">{item.label.toUpperCase()}</dt>
            <dd className="mt-2 font-display text-lg font-semibold">{item.value}</dd>
          </div>
        ))}
      </dl>

      <Reveal className="mt-14">
        <TiltedCard
          index={project.index}
          title={project.title}
          caption={project.category}
          accent={project.accent}
          imageSrc={project.imageSrc}
          height={480}
          onClick={project.liveUrl ? () => window.open(project.liveUrl ?? '', '_blank', 'noopener,noreferrer') : undefined}
        />
      </Reveal>

      <section className="grid gap-10 pt-24 md:grid-cols-[14rem_1fr]">
        <SectionLabel index="01" label="The story" className="md:pt-2" />
        <div className="max-w-2xl space-y-6 text-lg leading-relaxed text-ink-secondary">
          {project.story.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section className="grid gap-10 pt-24 md:grid-cols-[14rem_1fr]">
        <SectionLabel index="02" label="What stands out" className="md:pt-2" />
        <ul className="max-w-2xl divide-y divide-line-hairline border-y border-line-hairline">
          {project.highlights.map((highlight) => (
            <li key={highlight} className="flex gap-4 py-4">
              <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: project.accent }} />
              <span className="text-lg">{highlight}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="pt-24">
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

      <section className="grid gap-10 pt-24 md:grid-cols-[14rem_1fr]">
        <SectionLabel index="03" label="Built with" className="md:pt-2" />
        <ul className="flex flex-wrap gap-2">
          {project.stack.map((item) => (
            <li
              key={item}
              className="rounded-full border border-line-hairline px-4 py-1.5 font-mono text-[12px] tracking-index text-ink-secondary"
            >
              {item}
            </li>
          ))}
        </ul>
      </section>

      {project.slug === 'bol-khata' ? <BolKhataPreview showLink={false} /> : null}
      {project.slug === 'heisenbug-ai' ? <HeisenbugShowcase showLink={false} /> : null}

      <section className="mt-24 border-t border-line-hairline pt-10">
        <SectionLabel index="NEXT" label="Next project" />
        <div className="mt-6">
          <MagneticWrap strength={0.18}>
            <button
              type="button"
              onClick={() => navigateWithCurtain('/projects/' + next.slug)}
              data-cursor="link"
              className="text-left font-display text-[clamp(2.4rem,7vw,6rem)] font-semibold leading-none tracking-tightest"
            >
              {next.shortTitle} →
            </button>
          </MagneticWrap>
        </div>
      </section>
    </PageShell>
  )
}