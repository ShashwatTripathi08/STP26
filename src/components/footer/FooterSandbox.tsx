import type { ReactElement } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { ExternalLink, TransitionLink } from '../TransitionLink'
import { CONTACT_INFO } from '../../data/portfolioData'
import { useMumbaiClock } from '../../hooks/useMumbaiClock'
import type { RoutePath } from '../../types/portfolio'

const FOOTER_LINKS: { to: RoutePath; label: string }[] = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/lab', label: 'Lab' },
  { to: '/connect', label: 'Connect' },
]

export function FooterSandbox(): ReactElement {
  const clock = useMumbaiClock()

  return (
    <footer
      aria-label="Site footer"
      className="relative z-10 mt-20 overflow-x-clip border-t border-line-hairline bg-canvas-deep/55 pb-24 pt-12 md:pb-28 md:pt-14"
    >
      <div className="mx-auto w-full max-w-stage px-[var(--page-gutter)] sm:pr-14 md:pr-16">
        <div className="flex flex-col gap-5 border-b border-line-hairline pb-10 md:flex-row md:items-end md:justify-between">
          <p className="max-w-2xl font-sans text-[15px] leading-relaxed text-ink-secondary">
            Computer Engineering (AI &amp; ML) student in Mumbai, building clean, intentional web
            interfaces.
          </p>
          <a
            href={`mailto:${CONTACT_INFO.email}`}
            data-cursor="link"
            className="inline-flex w-fit shrink-0 items-center gap-1.5 font-sans text-[15px] font-medium text-ink underline-offset-4 transition-colors hover:underline"
          >
            {CONTACT_INFO.email}
            <ArrowUpRight size={15} strokeWidth={1.85} aria-hidden="true" />
          </a>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center">
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] tracking-index text-ink-secondary">
              {FOOTER_LINKS.map((item) => (
                <li key={item.to}>
                  <TransitionLink to={item.to} className="transition-colors hover:text-ink">
                    {item.label.toUpperCase()}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          <p className="tabular font-mono text-[11px] tracking-index text-ink-muted md:text-center">
            MUMBAI · {clock} IST
          </p>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] tracking-index text-ink-secondary md:justify-end">
            <li>
              <ExternalLink
                href={CONTACT_INFO.github}
                arrow={false}
                className="transition-colors hover:text-ink"
              >
                GITHUB
              </ExternalLink>
            </li>
            <li>
              <ExternalLink
                href={CONTACT_INFO.linkedin}
                arrow={false}
                className="transition-colors hover:text-ink"
              >
                LINKEDIN
              </ExternalLink>
            </li>
            <li>
              <ExternalLink
                href={CONTACT_INFO.instagram}
                arrow={false}
                className="transition-colors hover:text-ink"
              >
                INSTAGRAM
              </ExternalLink>
            </li>
          </ul>
        </div>

        <div className="mt-10 w-full overflow-hidden border-t border-line-hairline pt-6 text-center">
          <p
            aria-hidden="true"
            className="select-none whitespace-nowrap py-1 font-sculpt text-[clamp(2.2rem,9.2vw,10.5rem)] font-extrabold uppercase leading-[0.88] tracking-sculpt text-ink"
          >
            SHASHWAT
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line-hairline pt-6 font-mono text-[10px] tracking-index text-ink-muted">
          <span>© 2026 {CONTACT_INFO.name} · Mumbai</span>
          <span>Open to building &amp; learning</span>
        </div>
      </div>
    </footer>
  )
}
