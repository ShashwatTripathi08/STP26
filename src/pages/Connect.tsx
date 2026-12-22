import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactElement } from 'react'
import { Check, Copy, Mail, MapPin, Send } from 'lucide-react'
import { PageShell, Reveal, SectionLabel } from '../components/PageShell'
import { BUTTON_OUTLINE, BUTTON_PRIMARY, ExternalLink } from '../components/TransitionLink'
import { MagneticWrap } from '../components/ui/MagneticWrap'
import { CONNECT_TOPICS, CONTACT_INFO } from '../data/portfolioData'
import { useMumbaiClock } from '../hooks/useMumbaiClock'

export function Connect(): ReactElement {
  const clock = useMumbaiClock()
  const [selectedTopicId, setSelectedTopicId] = useState<string>(CONNECT_TOPICS[0].id)
  const [senderName, setSenderName] = useState<string>('')
  const [letterBody, setLetterBody] = useState<string>('')
  const [copied, setCopied] = useState<boolean>(false)
  const copyTimerRef = useRef<number>(0)

  const activeTopic = useMemo(
    () => CONNECT_TOPICS.find((topic) => topic.id === selectedTopicId) ?? CONNECT_TOPICS[0],
    [selectedTopicId],
  )

  useEffect(() => {
    return () => {
      window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const mailtoHref = useMemo(() => {
    const trimmedName = senderName.trim()
    const trimmedBody = letterBody.trim()
    const greeting = 'Hi Shashwat,\n\n'
    const closing = trimmedName ? `\n\nBest,\n${trimmedName}` : '\n\nBest,'
    const body = trimmedBody ? `${greeting}${trimmedBody}${closing}` : `${greeting}${activeTopic.prompt}${closing}`
    const params = new URLSearchParams({
      subject: activeTopic.subject,
      body,
    })
    return `mailto:${CONTACT_INFO.email}?${params.toString().replace(/\+/g, '%20')}`
  }, [activeTopic.prompt, activeTopic.subject, letterBody, senderName])

  const handleCopyEmail = useCallback((): void => {
    const markCopied = (): void => {
      setCopied(true)
      window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 2200)
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      void navigator.clipboard.writeText(CONTACT_INFO.email).then(markCopied).catch(() => {
        markCopied()
      })
      return
    }

    const temp = document.createElement('textarea')
    temp.value = CONTACT_INFO.email
    temp.setAttribute('readonly', '')
    temp.style.position = 'fixed'
    temp.style.opacity = '0'
    document.body.appendChild(temp)
    temp.select()
    try {
      document.execCommand('copy')
    } catch {
      return
    } finally {
      document.body.removeChild(temp)
    }
    markCopied()
  }, [])

  return (
    <PageShell title="Connect — Shashwat Tripathi">
      <header className="pb-12 md:pb-16">
        <SectionLabel index="04" label="Connect" />
        <h1 className="mt-5 font-sculpt text-[clamp(3.2rem,12vw,9.5rem)] font-extrabold leading-[0.86] tracking-sculpt">
          Connect
        </h1>
        <p className="mt-6 max-w-2xl font-serif text-[clamp(1.5rem,3vw,2.4rem)] italic leading-snug text-ink-secondary">
          I answer emails faster than DMs. Write a quick note below and it opens right in your mail
          app — no forms disappearing into a void.
        </p>
      </header>

      <div className="grid gap-12 border-t border-line-hairline pt-12 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-16">
        <aside className="flex flex-col gap-10">
          <Reveal>
            <div className="space-y-4">
              <p className="font-mono text-[10px] tracking-index text-ink-muted">DIRECT DESK</p>
              <p className="break-all font-display text-xl font-semibold text-ink">
                {CONTACT_INFO.email}
              </p>
              <button
                type="button"
                onClick={handleCopyEmail}
                data-cursor="link"
                className={BUTTON_OUTLINE + ' h-10 px-4 text-[11px]'}
                aria-live="polite"
              >
                {copied ? (
                  <>
                    <Check size={13} aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={13} aria-hidden="true" />
                    Copy email
                  </>
                )}
              </button>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <dl className="divide-y divide-line-hairline border-y border-line-hairline">
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="inline-flex items-center gap-2 font-mono text-[10px] tracking-index text-ink-muted">
                  <MapPin size={12} aria-hidden="true" />
                  CITY
                </dt>
                <dd className="font-display text-sm font-medium text-ink">{CONTACT_INFO.city}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="font-mono text-[10px] tracking-index text-ink-muted">LOCAL TIME</dt>
                <dd className="tabular font-mono text-xs text-ink">{clock} IST</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="font-mono text-[10px] tracking-index text-ink-muted">COORDS</dt>
                <dd className="tabular font-mono text-xs text-ink-secondary">{CONTACT_INFO.coords}</dd>
              </div>
            </dl>
          </Reveal>

          <Reveal delay={0.12}>
            <p className="mb-4 font-mono text-[10px] tracking-index text-ink-muted">ELSEWHERE</p>
            <ul className="divide-y divide-line-hairline border-y border-line-hairline">
              <li className="py-3.5">
                <ExternalLink
                  href={CONTACT_INFO.github}
                  className="flex items-center justify-between font-display text-base font-medium text-ink transition-opacity hover:opacity-70"
                >
                  <span>GitHub</span>
                  <span className="ml-auto mr-2 font-mono text-[11px] text-ink-muted">
                    {CONTACT_INFO.githubHandle.replace('github.com/', '@')}
                  </span>
                </ExternalLink>
              </li>
              <li className="py-3.5">
                <ExternalLink
                  href={CONTACT_INFO.linkedin}
                  className="flex items-center justify-between font-display text-base font-medium text-ink transition-opacity hover:opacity-70"
                >
                  <span>LinkedIn</span>
                  <span className="ml-auto mr-2 font-mono text-[11px] text-ink-muted">profile</span>
                </ExternalLink>
              </li>
              <li className="py-3.5">
                <ExternalLink
                  href={CONTACT_INFO.instagram}
                  className="flex items-center justify-between font-display text-base font-medium text-ink transition-opacity hover:opacity-70"
                >
                  <span>Instagram</span>
                  <span className="ml-auto mr-2 font-mono text-[11px] text-ink-muted">
                    {CONTACT_INFO.instagramHandle}
                  </span>
                </ExternalLink>
              </li>
            </ul>
          </Reveal>
        </aside>

        <Reveal delay={0.08}>
          <div className="relative rounded-sm border border-line-hairline bg-elevated p-6 shadow-[0_18px_48px_-28px_rgba(0,0,0,0.35)] sm:p-10">
            <span aria-hidden="true" className="crop-mark -left-[7px] -top-[7px]" />
            <span aria-hidden="true" className="crop-mark -right-[7px] -top-[7px]" />
            <span aria-hidden="true" className="crop-mark -bottom-[7px] -left-[7px]" />
            <span aria-hidden="true" className="crop-mark -bottom-[7px] -right-[7px]" />

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-hairline pb-5">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-index text-ink-muted">
                <Mail size={12} aria-hidden="true" />
                LETTER COMPOSER · NO SERVER
              </div>
              <span className="tabular font-mono text-[10px] tracking-index text-ink-muted">
                IST {clock}
              </span>
            </div>

            <div className="mt-6">
              <p className="font-mono text-[10px] tracking-index text-ink-muted">
                WHAT IS THIS ABOUT?
              </p>
              <div
                role="group"
                aria-label="Choose a topic"
                className="mt-3 flex flex-wrap gap-2"
              >
                {CONNECT_TOPICS.map((topic) => {
                  const active = topic.id === activeTopic.id
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedTopicId(topic.id)}
                      data-cursor="link"
                      className={
                        'rounded-full border px-4 py-2 font-mono text-[11px] tracking-index transition-colors ' +
                        (active
                          ? 'border-line-strong bg-inverted text-ink-inverted'
                          : 'border-line-hairline bg-surface/60 text-ink-secondary hover:border-line-strong hover:text-ink')
                      }
                    >
                      {topic.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-8 space-y-5 border-t border-line-hairline pt-7">
              <div className="flex flex-wrap items-baseline gap-2 border-b border-line-hairline pb-3 font-mono text-xs">
                <span className="text-ink-muted">TO</span>
                <span className="text-ink">{CONTACT_INFO.name}</span>
                <span className="text-ink-muted">&lt;{CONTACT_INFO.email}&gt;</span>
              </div>

              <div className="flex flex-wrap items-baseline gap-2 border-b border-line-hairline pb-3 font-mono text-xs">
                <span className="text-ink-muted">SUBJECT</span>
                <span className="font-medium text-ink">{activeTopic.subject}</span>
              </div>

              <div>
                <label
                  htmlFor="connect-letter-body"
                  className="font-serif text-xl italic text-ink"
                >
                  Hi Shashwat,
                </label>
                <textarea
                  id="connect-letter-body"
                  value={letterBody}
                  onChange={(event) => setLetterBody(event.target.value)}
                  rows={7}
                  placeholder={activeTopic.prompt}
                  className="mt-3 w-full resize-y border-0 border-b border-line-hairline bg-transparent pb-3 text-base leading-[1.9] text-ink placeholder:text-ink-muted/70 focus:border-line-strong focus:outline-none"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, transparent 0, transparent calc(1.9em - 1px), var(--border-hairline) calc(1.9em - 1px), var(--border-hairline) 1.9em)',
                  }}
                />
              </div>

              <div className="flex flex-col gap-2 sm:max-w-xs">
                <label
                  htmlFor="connect-sender-name"
                  className="font-mono text-[10px] tracking-index text-ink-muted"
                >
                  FROM (OPTIONAL)
                </label>
                <input
                  id="connect-sender-name"
                  type="text"
                  value={senderName}
                  onChange={(event) => setSenderName(event.target.value)}
                  placeholder="Your name"
                  className="border-0 border-b border-line-hairline bg-transparent py-2 font-serif text-xl italic text-ink placeholder:text-ink-muted/60 focus:border-line-strong focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-line-hairline pt-6">
              <p className="max-w-xs text-xs leading-relaxed text-ink-muted">
                Opens your default email client with the draft filled in. Nothing is stored here.
              </p>
              <div className="flex flex-wrap gap-3">
                <MagneticWrap>
                  <a
                    href={mailtoHref}
                    data-cursor="link"
                    className={BUTTON_PRIMARY}
                  >
                    <Send size={13} aria-hidden="true" />
                    Open mail app
                  </a>
                </MagneticWrap>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </PageShell>
  )
}
