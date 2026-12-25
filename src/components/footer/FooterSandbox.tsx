import { useEffect, useRef, useState } from 'react'
import type { ReactElement } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { ExternalLink, TransitionLink } from '../TransitionLink'
import { useToast } from '../../context/ToastContext'
import { CONTACT_INFO } from '../../data/portfolioData'
import { useMumbaiClock } from '../../hooks/useMumbaiClock'
import type { RoutePath } from '../../types/portfolio'

const FOOTER_LINKS: { to: RoutePath; label: string }[] = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/notes', label: 'Notes' },
  { to: '/connect', label: 'Connect' },
]

async function copyEmailText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    return fallbackCopyEmail(text)
  }
  return fallbackCopyEmail(text)
}

function fallbackCopyEmail(text: string): boolean {
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export function FooterSandbox(): ReactElement {
  const clock = useMumbaiClock()
  const { showToast } = useToast()
  const [copied, setCopied] = useState<boolean>(false)
  const resetTimerRef = useRef<number>(0)

  useEffect(() => {
    return () => {
      window.clearTimeout(resetTimerRef.current)
    }
  }, [])

  const handleCopyEmail = (): void => {
    void copyEmailText(CONTACT_INFO.email).then((ok) => {
      if (!ok) {
        return
      }
      setCopied(true)
      showToast('Email copied')
      window.clearTimeout(resetTimerRef.current)
      resetTimerRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 1800)
    })
  }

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
          <div className="inline-flex w-fit shrink-0 items-center gap-2">
            <a
              href={`mailto:${CONTACT_INFO.email}`}
              data-cursor="link"
              className="inline-flex items-center gap-1.5 font-sans text-[15px] font-medium text-ink underline-offset-4 transition-colors hover:underline"
            >
              {CONTACT_INFO.email}
              <ArrowUpRight size={15} strokeWidth={1.85} aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              title="Copy email"
              data-cursor="link"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-line-hairline text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
            >
              {copied ? (
                <Check size={13} strokeWidth={1.9} aria-hidden="true" />
              ) : (
                <Copy size={13} strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>
          </div>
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
