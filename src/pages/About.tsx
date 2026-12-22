import type { ReactElement } from 'react'
import { PageShell, Reveal, SectionLabel } from '../components/PageShell'
import { BUTTON_OUTLINE, BUTTON_PRIMARY, ExternalLink, TransitionLink } from '../components/TransitionLink'
import { EditorialPortrait } from '../components/about/EditorialPortrait'
import { StudioLanyard } from '../components/about/StudioLanyard'
import { MagneticWrap } from '../components/ui/MagneticWrap'
import { ABOUT_PROFILE, LEARNING_TRACKS, PORTRAIT_ASSETS } from '../data/portfolioData'
import { usePointerFine } from '../hooks/usePointerFine'

const ALLOWED_FACTS = new Set(['based in', 'studying'])

export function About(): ReactElement {
  const pointerFine = usePointerFine()
  const visibleFacts = ABOUT_PROFILE.facts.filter((fact) =>
    ALLOWED_FACTS.has(fact.label.toLowerCase()),
  )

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
                    index === 0 ? 'text-[18px] font-medium leading-[1.6] text-ink md:text-[20px]' : undefined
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
            <span className="font-mono text-[11px] tracking-index text-ink-muted">
              {String(LEARNING_TRACKS.length).padStart(2, '0')} ACTIVE TRACKS
            </span>
          </div>
        </Reveal>

        <div className="mt-8 grid border-l border-t border-line-hairline sm:grid-cols-2 lg:grid-cols-3">
          {LEARNING_TRACKS.map((track, index) => (
            <Reveal key={track.id} delay={(index % 3) * 0.05} className="h-full">
              <article className="flex h-full flex-col justify-between border-b border-r border-line-hairline p-6 transition-colors hover:bg-surface/70 sm:p-7">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-index text-ink-muted">
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <span>{track.language.toUpperCase()}</span>
                  </div>
                  <h3 className="mt-5 font-sans text-xl font-semibold tracking-[-0.02em] text-ink">
                    {track.title}
                  </h3>
                  <p className="mt-2.5 font-sans text-[14px] leading-[1.65] text-ink-secondary">
                    {track.note}
                  </p>
                </div>

                {track.repoUrl ? (
                  <div className="mt-7 pt-1">
                    <ExternalLink
                      href={track.repoUrl}
                      className="inline-flex items-center gap-1.5 font-sans text-[13px] font-medium text-ink underline underline-offset-4 transition-opacity hover:opacity-75"
                    >
                      Notes on GitHub
                    </ExternalLink>
                  </div>
                ) : (
                  <p className="mt-7 pt-1 font-mono text-[10px] tracking-index text-ink-muted">
                    IN NOTEBOOKS
                  </p>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section
        aria-label="Next steps"
        className="mt-20 flex flex-wrap items-end justify-between gap-6 border-t border-line-hairline pt-12"
      >
        <Reveal>
          <p className="font-mono text-[11px] tracking-index text-ink-muted">KEEP EXPLORING</p>
          <h2 className="mt-2.5 font-serif text-[clamp(1.9rem,4vw,3rem)] italic leading-tight text-ink">
            Want to see what all that curiosity turns into?
          </h2>
        </Reveal>

        <Reveal delay={0.08} className="flex flex-wrap gap-3">
          <MagneticWrap>
            <TransitionLink to="/projects" className={BUTTON_PRIMARY} holdKey="about-projects">
              Browse projects
            </TransitionLink>
          </MagneticWrap>
          <MagneticWrap>
            <TransitionLink to="/connect" className={BUTTON_OUTLINE} holdKey="about-connect">
              Write a note
            </TransitionLink>
          </MagneticWrap>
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
