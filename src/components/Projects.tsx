import type { ReactElement } from 'react'
import { PageShell, Reveal, SectionLabel } from './PageShell'
import { TiltedCard } from './ui/TiltedCard'
import { ExternalLink, TransitionLink } from './TransitionLink'
import { useTransition } from '../context/TransitionContext'
import { PROJECTS } from '../data/portfolioData'

const COUNT_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']

export function Projects(): ReactElement {
  const { navigateWithCurtain } = useTransition()
  const countWord = COUNT_WORDS[PROJECTS.length] ?? String(PROJECTS.length)
  const countNoun = PROJECTS.length === 1 ? 'build' : 'builds'

  return (
    <PageShell title="Projects — Shashwat Tripathi">
      <header className="flex flex-wrap items-end justify-between gap-6 pb-16">
        <div>
          <SectionLabel index="02" label="Projects" />
          <h1 className="mt-4 font-sculpt text-[clamp(3.4rem,13vw,11rem)] font-extrabold leading-[0.86] tracking-sculpt">
            Projects
          </h1>
        </div>
        <p className="max-w-sm text-lg leading-relaxed text-ink-secondary">
          {countWord} {countNoun} so far. Each one taught me something I did not know when I started it.
        </p>
      </header>

      <div className="grid gap-x-8 gap-y-16 md:grid-cols-2">
        {PROJECTS.map((project, index) => (
          <Reveal key={project.slug} delay={(index % 2) * 0.08}>
            <article>
              <TiltedCard
                index={project.index}
                title={project.title}
                caption={project.category}
                accent={project.accent}
                imageSrc={project.imageSrc}
                height={420}
                onClick={() => navigateWithCurtain('/projects/' + project.slug)}
              />
              <div className="mt-6 flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold leading-tight tracking-tightest">{project.title}</h2>
                  <p className="mt-2 max-w-md text-ink-secondary">{project.tagline}</p>
                </div>
                <span className="shrink-0 font-mono text-[11px] tracking-index text-ink-muted">{project.year}</span>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.stack.slice(0, 5).map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-line-hairline px-3 py-1 font-mono text-[11px] tracking-index text-ink-secondary"
                  >
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[12px] tracking-index">
                <TransitionLink to={'/projects/' + project.slug} className="underline underline-offset-4">
                  CASE STUDY
                </TransitionLink>
                <ExternalLink href={project.repoUrl} className="inline-flex items-center gap-1">
                  GITHUB
                </ExternalLink>
                {project.liveUrl ? (
                  <ExternalLink href={project.liveUrl} className="inline-flex items-center gap-1">
                    LIVE SITE
                  </ExternalLink>
                ) : null}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </PageShell>
  )
}