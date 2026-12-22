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
    const body = trimmedBody
      ? `${greeting}${trimmedBody}${closing}`
      : `${greeting}${activeTopic.prompt}${closing}`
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
      <header className="pb-5 md:flex md:items-end md:justify-between md:gap-8 md:pb-6">
        <div>
          <SectionLabel index="04" label="Connect" />
          <h1 className="mt-2 font-sculpt text-[clamp(2.5rem,5.8vw,4.5rem)] font-extrabold leading-[0.9] tracking-sculpt">
            Connect
          </h1>
        </div>
        <p className="mt-3 max-w-md font-sans text-[14px] leading-[1.55] text-ink-secondary md:mt-0 md:pb-1 md:text-[15px]">
          I answer emails faster than DMs. Write a quick note below and it opens right in your mail
          app.
        </p>
      </header>

      <div className="grid gap-8 border-t border-line-hairline pt-6 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)] lg:gap-12">
        <aside className="flex flex-col gap-6">
          <Reveal>
            <div className="space-y-3">
              <p className="font-mono text-[10px] tracking-index text-ink-muted">DIRECT DESK</p>
              <p className="break-all font-sans text-[18px] font-semibold tracking-[-0.015em] text-ink">
                {CONTACT_INFO.email}
              </p>
              <button
                type="button"
                onClick={handleCopyEmail}
                data-cursor="link"
                className={BUTTON_OUTLINE + ' h-10 px-4 text-[13px]'}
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

          <Reveal delay={0.05}>
            <dl className="divide-y divide-line-hairline border-y border-line-hairline">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="inline-flex items-center gap-2 font-mono text-[10px] tracking-index text-ink-muted">
                  <MapPin size={12} aria-hidden="true" />
                  CITY
                </dt>
                <dd className="font-sans text-[14px] font-medium text-ink">{CONTACT_INFO.city}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="font-mono text-[10px] tracking-index text-ink-muted">LOCAL TIME</dt>
                <dd className="tabular font-mono text-xs text-ink">{clock} IST</dd>
              </div>
            </dl>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mb-2.5 font-mono text-[10px] tracking-index text-ink-muted">ELSEWHERE</p>
            <ul className="divide-y divide-line-hairline border-y border-line-hairline">
              <li className="py-2.5">
                <ExternalLink
                  href={CONTACT_INFO.github}
                  className="flex items-center justify-between font-sans text-[15px] font-medium text-ink transition-opacity hover:opacity-70"
                >
                  <span>GitHub</span>
                  <span className="ml-auto mr-2 font-mono text-[11px] text-ink-muted">
                    {CONTACT_INFO.githubHandle.replace('github.com/', '@')}
                  </span>
                </ExternalLink>
              </li>
              <li className="py-2.5">
                <ExternalLink
                  href={CONTACT_INFO.linkedin}
                  className="flex items-center justify-between font-sans text-[15px] font-medium text-ink transition-opacity hover:opacity-70"
                >
                  <span>LinkedIn</span>
                  <span className="ml-auto mr-2 font-mono text-[11px] text-ink-muted">profile</span>
                </ExternalLink>
              </li>
              <li className="py-2.5">
                <ExternalLink
                  href={CONTACT_INFO.instagram}
                  className="flex items-center justify-between font-sans text-[15px] font-medium text-ink transition-opacity hover:opacity-70"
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

        <Reveal delay={0.05}>
          <div className="relative rounded-sm border border-line-hairline bg-elevated p-5 shadow-[0_18px_48px_-28px_rgba(0,0,0,0.35)] sm:p-7">
            <span aria-hidden="true" className="crop-mark -left-[7px] -top-[7px]" />
            <span aria-hidden="true" className="crop-mark -right-[7px] -top-[7px]" />
            <span aria-hidden="true" className="crop-mark -bottom-[7px] -left-[7px]" />
            <span aria-hidden="true" className="crop-mark -bottom-[7px] -right-[7px]" />

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-hairline pb-3.5">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-index text-ink-muted">
                <Mail size={12} aria-hidden="true" />
                LETTER COMPOSER · NO SERVER
              </div>
              <span className="tabular font-mono text-[10px] tracking-index text-ink-muted">
                IST {clock}
              </span>
            </div>

            <div className="mt-4">
              <p className="font-mono text-[10px] tracking-index text-ink-muted">
                WHAT IS THIS ABOUT?
              </p>
              <div
                role="group"
                aria-label="Choose a topic"
                className="mt-2.5 flex flex-wrap gap-2"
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
                        'rounded-full border px-3.5 py-1.5 font-sans text-[13px] font-medium transition-all duration-200 ' +
                        (active
                          ? 'border-line-strong bg-inverted text-ink-inverted'
                          : 'border-line-hairline bg-surface/60 text-ink-secondary hover:border-line-strong hover:bg-surface hover:text-ink')
                      }
                    >
                      {topic.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-5 space-y-3.5 border-t border-line-hairline pt-4">
              <div className="flex flex-wrap items-baseline gap-2 border-b border-line-hairline pb-2.5 font-sans text-[13px]">
                <span className="font-mono text-[10px] tracking-index text-ink-muted">TO</span>
                <span className="font-medium text-ink">{CONTACT_INFO.name}</span>
                <span className="text-ink-muted">&lt;{CONTACT_INFO.email}&gt;</span>
              </div>

              <div className="flex flex-wrap items-baseline gap-2 border-b border-line-hairline pb-2.5 font-sans text-[13px]">
                <span className="font-mono text-[10px] tracking-index text-ink-muted">SUBJECT</span>
                <span className="font-medium text-ink">{activeTopic.subject}</span>
              </div>

              <div>
                <label
                  htmlFor="connect-letter-body"
                  className="font-serif text-lg italic text-ink"
                >
                  Hi Shashwat,
                </label>
                <textarea
                  id="connect-letter-body"
                  value={letterBody}
                  onChange={(event) => setLetterBody(event.target.value)}
                  rows={4}
                  placeholder={activeTopic.prompt}
                  className="mt-1.5 w-full resize-y border-0 border-b border-line-hairline bg-transparent pb-2 font-sans text-[15px] leading-[1.85] text-ink placeholder:text-ink-muted/70 focus:border-line-strong focus:outline-none"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, transparent 0, transparent calc(1.85em - 1px), var(--border-hairline) calc(1.85em - 1px), var(--border-hairline) 1.85em)',
                  }}
                />
              </div>

              <div className="flex flex-col gap-1 sm:max-w-xs">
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
                  className="border-0 border-b border-line-hairline bg-transparent py-1.5 font-sans text-[15px] text-ink placeholder:text-ink-muted/60 focus:border-line-strong focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line-hairline pt-4">
              <p className="max-w-xs font-sans text-[12px] leading-relaxed text-ink-muted">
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

      <section
        aria-label="Closing note"
        className="mt-20 border-t border-line-hairline pb-4 pt-14 md:mt-24 md:pt-16"
      >
        <Reveal>
          <div className="max-w-3xl">
            <h2 className="font-sculpt text-[clamp(2.8rem,7vw,5.6rem)] font-extrabold leading-[0.9] tracking-sculpt text-ink">
              Thank you.
            </h2>
            <p className="mt-6 max-w-[60ch] font-sans text-[16px] leading-[1.7] text-ink-secondary md:text-[18px]">
              Thanks for taking the time to explore my work. Whether you have a question, an idea to
              bounce around, or a project you’d like to build together, feel free to drop a note—it’d
              mean a lot.
            </p>
          </div>
        </Reveal>
      </section>
    </PageShell>
  )
}
