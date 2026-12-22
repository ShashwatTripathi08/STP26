import { useEffect } from 'react'
import type { ChangeEvent, ReactElement } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { PROJECTS } from '../data/portfolioData'
import { useNearViewport } from '../hooks/useNearViewport'
import { MOTION } from '../types/portfolio'
import { TransitionLink, BUTTON_OUTLINE } from './TransitionLink'
import { Reveal, SectionLabel } from './PageShell'

interface Segment {
  text: string
  mark?: boolean
}

const BROKEN: Segment[][] = [
  [{ text: 'int main()' }],
  [{ text: '{' }],
  [{ text: 'for (int i = 0' }, { text: ':', mark: true }, { text: ' i < n' }, { text: ':', mark: true }, { text: ' i++)' }],
  [{ text: '(', mark: true }],
  [{ text: 'printf("%d\\n", arr[i]' }, { text: '|', mark: true }, { text: ';' }],
  [{ text: ')', mark: true }],
  [{ text: 'return 0' }, { text: ':', mark: true }],
  [{ text: '}' }],
]

const REPAIRED: Segment[][] = [
  [{ text: 'int main()' }],
  [{ text: '{' }],
  [{ text: '    for (int i = 0' }, { text: ';', mark: true }, { text: ' i < n' }, { text: ';', mark: true }, { text: ' i++)' }],
  [{ text: '    ' }, { text: '{', mark: true }],
  [{ text: '        printf("%d\\n", arr[i]' }, { text: ')', mark: true }, { text: ';' }],
  [{ text: '    ' }, { text: '}', mark: true }],
  [{ text: '    return 0' }, { text: ';', mark: true }],
  [{ text: '}' }],
]

const STEPS: string[] = [
  'Drop in a messy scan',
  'The raw file goes to a vision model, no OCR in between',
  'Content is sorted into theory, formulas and code',
  'Broken syntax gets repaired',
  'You get a clean Markdown cheat sheet',
]

function renderCode(lines: Segment[][], markStyle: string): ReactElement {
  return (
    <>
      {lines.map((line, lineIndex) => (
        <div key={lineIndex} className="whitespace-pre">
          {line.map((segment, index) =>
            segment.mark ? (
              <span key={index} className={markStyle}>
                {segment.text}
              </span>
            ) : (
              <span key={index}>{segment.text}</span>
            ),
          )}
          {line.length === 0 ? ' ' : null}
        </div>
      ))}
    </>
  )
}

export interface HeisenbugShowcaseProps {
  showLink?: boolean
}

export function HeisenbugShowcase({ showLink = true }: HeisenbugShowcaseProps): ReactElement {
  const project = PROJECTS.find((item) => item.slug === 'heisenbug-ai')
  const reduceMotion = useReducedMotion()
  const { ref, near } = useNearViewport<HTMLDivElement>('0px', true)
  const position = useMotionValue<number>(96)
  const clip = useTransform(position, (value) => 'inset(0% ' + (100 - value) + '% 0% 0%)')
  const handleLeft = useTransform(position, (value) => value + '%')

  useEffect(() => {
    if (!near) {
      return undefined
    }
    if (reduceMotion) {
      position.set(50)
      return undefined
    }
    const controls = animate(position, 50, { duration: 1.3, ease: MOTION.PAGE_REVEAL_EASE, delay: 0.3 })
    return () => {
      controls.stop()
    }
  }, [near, position, reduceMotion])

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    position.set(Number(event.target.value))
  }

  return (
    <section aria-label="Heisenbug AI preview" className="grid gap-12 py-24 md:grid-cols-2 md:items-center md:gap-20">
      <Reveal className="md:order-2">
        <SectionLabel index="03" label="Heisenbug AI" />
        <h2 className="mt-5 font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[1.02] tracking-tightest">
          Scans break code. This puts it back.
        </h2>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-secondary">
          Scanned notes turn semicolons into colons and braces into brackets. Heisenbug AI sends the file straight to a
          vision model, sorts what it finds, repairs the syntax and hands back a clean cheat sheet.
        </p>
        <ol className="mt-6 space-y-2">
          {STEPS.map((step, index) => (
            <li key={step} className="flex gap-3 text-sm text-ink-secondary">
              <span className="font-mono text-[11px] tracking-index" style={{ color: 'var(--build-heisenbug)' }}>
                0{index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        {showLink && project ? (
          <div className="mt-8">
            <TransitionLink to="/projects/heisenbug-ai" className={BUTTON_OUTLINE}>
              Read the build
            </TransitionLink>
          </div>
        ) : null}
      </Reveal>

      <Reveal delay={0.1} className="md:order-1">
        <div ref={ref} className="mx-auto w-full max-w-xl">
          <div className="mb-2 flex justify-between font-mono text-[10px] tracking-index text-ink-muted">
            <span>SCANNED</span>
            <span>REPAIRED</span>
          </div>
          <div
            data-cursor="drag"
            data-cursor-label="Drag"
            className="relative overflow-hidden rounded-xl border border-line-hairline bg-elevated font-mono text-[13px] leading-6"
          >
            <div className="p-5 text-ink">{renderCode(REPAIRED, 'rounded-sm bg-build-heisenbug-soft px-px text-ink')}</div>
            <motion.div
              aria-hidden="true"
              className="absolute inset-0 bg-canvas-deep p-5 text-ink-secondary"
              style={{ clipPath: clip }}
            >
              {renderCode(BROKEN, 'text-ink underline decoration-build-heisenbug decoration-wavy underline-offset-4')}
            </motion.div>
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-px"
              style={{ left: handleLeft, backgroundColor: 'var(--build-heisenbug)' }}
            >
              <span
                className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-canvas"
                style={{ borderColor: 'var(--build-heisenbug)' }}
              />
            </motion.div>
            <input
              type="range"
              min={0}
              max={100}
              step={0.5}
              defaultValue={50}
              onChange={handleChange}
              aria-label="Compare the scanned code with the repaired code"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
          <p className="mt-3 font-mono text-[10px] tracking-index text-ink-muted">DRAG TO COMPARE</p>
        </div>
      </Reveal>
    </section>
  )
}