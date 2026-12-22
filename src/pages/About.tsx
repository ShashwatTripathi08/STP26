import type { ReactElement } from 'react'
import { DitherVeil } from '../components/DitherVeil'
import { PageShell, Reveal, SectionLabel } from '../components/PageShell'
import { BUTTON_OUTLINE, BUTTON_PRIMARY, ExternalLink, TransitionLink } from '../components/TransitionLink'
import { StudioLanyard } from '../components/about/StudioLanyard'
import { MagneticWrap } from '../components/ui/MagneticWrap'
import { ABOUT_PROFILE, LEARNING_TRACKS, PORTRAIT_ASSETS } from '../data/portfolioData'

export function About(): ReactElement {
  return (
    <PageShell title="About — Shashwat Tripathi">
      <header className="pb-14 md:pb-20">
        <SectionLabel index="01" label="About" />
        <h1 className="mt-5 font-sculpt text-[clamp(3.2rem,12vw,9.5rem)] font-extrabold leading-[0.86] tracking-sculpt">
          About
        </h1>
        <p className="mt-6 max-w-3xl font-serif text-[clamp(1.6rem,3.4vw,2.8rem)] italic leading-[1.15] text-ink-secondary">
          {ABOUT_PROFILE.headline}
        </p>
      </header>

      <section
        aria-label="Personal background"
        className="grid gap-12 border-t border-line-hairline pt-12 md:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] md:gap-16"
      >
        <Reveal>
          <figure className="relative mx-auto w-full max-w-[420px] md:mx-0">
            <div className="relative aspect-[576/1024] w-full overflow-hidden border border-line-hairline bg-canvas-deep">
              <DitherVeil
                src={PORTRAIT_ASSETS.secondary}
                alt="Close-up portrait of Shashwat Tripathi"
                pixelSize={3}
                revealRadius={180}
                className="h-full w-full"
              />
            </div>
            <figcaption className="mt-3 flex items-center justify-between font-mono text-[10px] tracking-index text-ink-muted">
              <span>FIG. 02 · DITHER STUDY</span>
              <span>MUMBAI, IN</span>
            </figcaption>
          </figure>
        </Reveal>

        <div className="flex min-w-0 flex-col justify-between gap-12">
          <Reveal delay={0.08}>
            <div className="max-w-[62ch] space-y-6 text-lg leading-[1.7] text-ink-secondary">
              {ABOUT_PROFILE.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={index === 0 ? 'text-xl leading-[1.6] text-ink' : undefined}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.14}>
            <dl className="divide-y divide-line-hairline border-y border-line-hairline">
              {ABOUT_PROFILE.facts.map((fact) => (
                <div
                  key={fact.label}
                  className="grid grid-cols-[minmax(0,140px)_minmax(0,1fr)] gap-4 py-4 sm:grid-cols-[180px_1fr]"
                >
                  <dt className="font-mono text-[11px] tracking-index text-ink-muted">
                    {fact.label.toUpperCase()}
                  </dt>
                  <dd className="font-display text-base font-medium text-ink">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section
        aria-label="Studio pass"
        className="mt-24 grid gap-10 border-t border-line-hairline pt-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16"
      >
        <Reveal>
          <SectionLabel index="01.A" label="Studio pass" />
          <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.6rem)] font-semibold leading-[1.02] tracking-tightest">
            Give the badge a pull.
          </h2>
          <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-ink-secondary">
            Most of my days bounce between textbooks, reading novels on quiet evenings, and testing
            small interface ideas after midnight. The pass hangs on a spring wire — grab it, flick
            it sideways, and watch it settle back into place.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <MagneticWrap>
              <TransitionLink to="/lab" className={BUTTON_OUTLINE} holdKey="about-lab">
                Open the lab
              </TransitionLink>
            </MagneticWrap>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative rounded-2xl border border-line-hairline bg-surface/60 px-4 pt-0 pb-4 sm:px-8">
            <span aria-hidden="true" className="crop-mark -left-[7px] -top-[7px]" />
            <span aria-hidden="true" className="crop-mark -right-[7px] -top-[7px]" />
            <StudioLanyard />
          </div>
        </Reveal>
      </section>

      <section aria-label="Learning tracks" className="mt-24 border-t border-line-hairline pt-14">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel index="01.B" label="Learning tracks" />
              <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.6rem)] font-semibold leading-[1.02] tracking-tightest">
                What I am studying
              </h2>
            </div>
            <span className="font-mono text-[11px] tracking-index text-ink-muted">
              {String(LEARNING_TRACKS.length).padStart(2, '0')} ACTIVE TRACKS
            </span>
          </div>
        </Reveal>

        <div className="mt-10 grid border-l border-t border-line-hairline sm:grid-cols-2 lg:grid-cols-3">
          {LEARNING_TRACKS.map((track, index) => (
            <Reveal key={track.id} delay={(index % 3) * 0.06} className="h-full">
              <article className="flex h-full flex-col justify-between border-b border-r border-line-hairline p-6 transition-colors hover:bg-surface/70 sm:p-8">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-index text-ink-muted">
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <span>{track.language.toUpperCase()}</span>
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-semibold tracking-tightest text-ink">
                    {track.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{track.note}</p>
                </div>

                {track.repoUrl ? (
                  <div className="mt-8 pt-2">
                    <ExternalLink
                      href={track.repoUrl}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-index text-ink underline underline-offset-4"
                    >
                      NOTES ON GITHUB
                    </ExternalLink>
                  </div>
                ) : (
                  <p className="mt-8 pt-2 font-mono text-[10px] tracking-index text-ink-muted">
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
        className="mt-24 flex flex-wrap items-end justify-between gap-8 border-t border-line-hairline pt-14"
      >
        <Reveal>
          <p className="font-mono text-[11px] tracking-index text-ink-muted">KEEP EXPLORING</p>
          <h2 className="mt-3 font-serif text-[clamp(2rem,4.5vw,3.4rem)] italic leading-tight text-ink">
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
    </PageShell>
  )
}
