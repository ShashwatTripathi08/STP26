import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { PROJECTS } from '../data/portfolioData'
import { useNearViewport } from '../hooks/useNearViewport'
import { ExternalLink, TransitionLink, BUTTON_OUTLINE, BUTTON_PRIMARY } from './TransitionLink'
import { Reveal, SectionLabel } from './PageShell'

const SENTENCE = 'Ramesh ke 140 rupaye udhaar likho aur 2 packet doodh stock se kam karo'
const READBACK = 'Ramesh ko 140 rupaye udhaar likha.'
const CHIPS: { label: string; value: string }[] = [
  { label: 'Customer', value: 'Ramesh' },
  { label: 'Udhaar', value: '₹140' },
  { label: 'Stock', value: 'Doodh, minus 2 packet' },
]
const TYPE_MS = 32
const CHIP_MS = 420

export interface BolKhataPreviewProps {
  showLink?: boolean
}

export function BolKhataPreview({ showLink = true }: BolKhataPreviewProps): ReactElement {
  const project = PROJECTS.find((item) => item.slug === 'bol-khata')
  const reduceMotion = useReducedMotion()
  const { ref, near } = useNearViewport<HTMLDivElement>('0px', true)
  const [runId, setRunId] = useState<number>(0)
  const [typed, setTyped] = useState<number>(0)
  const [chips, setChips] = useState<number>(0)
  const [done, setDone] = useState<boolean>(false)

  useEffect(() => {
    if (!near) {
      return undefined
    }
    if (reduceMotion) {
      setTyped(SENTENCE.length)
      setChips(CHIPS.length)
      setDone(true)
      return undefined
    }
    setTyped(0)
    setChips(0)
    setDone(false)
    const timers: number[] = []
    let count = 0
    const typer = window.setInterval(() => {
      count += 1
      setTyped(count)
      if (count >= SENTENCE.length) {
        window.clearInterval(typer)
        CHIPS.forEach((_chip, index) => {
          timers.push(window.setTimeout(() => setChips(index + 1), CHIP_MS * (index + 1)))
        })
        timers.push(window.setTimeout(() => setDone(true), CHIP_MS * (CHIPS.length + 1)))
      }
    }, TYPE_MS)
    return () => {
      window.clearInterval(typer)
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [near, reduceMotion, runId])

  const listening = near && typed < SENTENCE.length

  return (
    <section ref={ref} aria-label="Bol Khata preview" className="grid gap-12 py-24 md:grid-cols-2 md:items-center md:gap-20">
      <Reveal>
        <SectionLabel index="02" label="Bol Khata" />
        <h2 className="mt-5 font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[1.02] tracking-tightest">
          Say the entry out loud. The ledger writes itself.
        </h2>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-secondary">
          Bol Khata is a counter ledger for kirana stores. It understands Hinglish, finds the customer, reads the amount
          and updates udhaar and stock. It all runs in the browser, so there is no key and no backend.
        </p>
        <p className="sr-only">
          Example: saying {SENTENCE} adds 140 rupees of udhaar for Ramesh and reduces the milk stock by 2 packets.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {project && project.liveUrl ? (
            <ExternalLink href={project.liveUrl} className={BUTTON_PRIMARY}>
              Open the live app
            </ExternalLink>
          ) : null}
          {showLink ? (
            <TransitionLink to="/projects/bol-khata" className={BUTTON_OUTLINE}>
              Read the build
            </TransitionLink>
          ) : null}
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="mx-auto w-full max-w-sm">
          <div
            aria-hidden="true"
            className="w-full rounded-[28px] border border-line-hairline bg-elevated p-5"
            style={{ boxShadow: '0 30px 70px -30px color-mix(in srgb, var(--build-bolkhata) 45%, transparent)' }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-index text-ink-muted">
                {listening ? 'LISTENING' : done ? 'SAVED' : 'READING'}
              </span>
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: 'var(--build-bolkhata)' }}>
                {listening ? (
                  <span className="absolute inset-0 animate-ping rounded-full opacity-40" style={{ backgroundColor: 'var(--build-bolkhata)' }} />
                ) : null}
                <span className="relative h-3 w-2 rounded-full bg-white" />
              </span>
            </div>

            <p className="mt-5 min-h-[5.5rem] text-lg leading-snug">
              {SENTENCE.slice(0, typed)}
              {listening ? <span className="ml-0.5 inline-block h-5 w-px translate-y-1 bg-ink" /> : null}
            </p>

            <ul className="mt-4 space-y-2">
              {CHIPS.map((chip, index) => (
                <li
                  key={chip.label}
                  className="flex items-center justify-between rounded-xl border border-line-hairline px-3 py-2.5 transition-all duration-500"
                  style={{
                    opacity: index < chips ? 1 : 0,
                    transform: index < chips ? 'translateY(0)' : 'translateY(8px)',
                    borderColor: index < chips ? 'var(--build-bolkhata)' : undefined,
                  }}
                >
                  <span className="font-mono text-[10px] tracking-index text-ink-muted">{chip.label.toUpperCase()}</span>
                  <span className="text-sm font-semibold">{chip.value}</span>
                </li>
              ))}
            </ul>

            <p className="mt-4 min-h-[1.25rem] font-mono text-[11px] text-ink-secondary" style={{ opacity: done ? 1 : 0 }}>
              Readback: {READBACK}
            </p>
          </div>
          <div className="mt-3 flex justify-end px-1">
            <button
              type="button"
              onClick={() => setRunId((current) => current + 1)}
              aria-label="Replay Bol Khata voice entry preview"
              className="rounded-sm font-mono text-[10px] tracking-index text-ink-muted underline underline-offset-4 transition-colors hover:text-ink focus-visible:text-ink"
            >
              REPLAY
            </button>
          </div>
        </div>
      </Reveal>
    </section>
  )
}