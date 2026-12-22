import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FocusEvent, ReactElement } from 'react'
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
  const inputRef = useRef<HTMLInputElement>(null)
  const [sliderFocused, setSliderFocused] = useState<boolean>(false)
  const position = useMotionValue<number>(58)
  const clip = useTransform(position, (value) => 'inset(0% ' + (100 - value) + '% 0% 0%)')
  const handleLeft = useTransform(position, (value) => value + '%')

  useEffect(() => {
    const syncInput = (value: number): void => {
      const node = inputRef.current
      if (!node) {
        return
      }
      const rounded = Math.round(value)
      node.value = String(value)
      node.setAttribute('aria-valuetext', rounded + '% scanned, ' + (100 - rounded) + '% repaired')
    }
    syncInput(position.get())
    return position.on('change', syncInput)
  }, [position])

  useEffect(() => {
    if (!near) {
      return undefined
    }
    if (reduceMotion) {
      position.set(28)
      return undefined
    }
    const controls = animate(position, 28, { duration: 1.3, ease: MOTION.PAGE_REVEAL_EASE, delay: 0.3 })
    return () => {
      controls.stop()
    }
  }, [near, position, reduceMotion])

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    position.set(Number(event.target.value))
  }

  const handleFocus = (event: FocusEvent<HTMLInputElement>): void => {
    setSliderFocused(event.currentTarget.matches(':focus-visible'))
  }

  const handleBlur = (): void => {
    setSliderFocused(false)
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
            className="relative overflow-hidden rounded-xl border border-line-hairline bg-[var(--bg-elevated)] font-mono text-[13px] leading-6"
            style={{
              outline: sliderFocused ? '2px solid var(--focus-ring)' : undefined,
              outlineOffset: sliderFocused ? '3px' : undefined,
            }}
          >
            <div className="relative z-0 bg-[var(--bg-elevated)] p-5 text-[var(--ink-primary)]">
              {renderCode(REPAIRED, 'rounded-sm bg-[var(--build-heisenbug-soft)] px-px text-[var(--ink-primary)]')}
            </div>
            <motion.div
              aria-hidden="true"
              className="absolute inset-0 z-[1] bg-[var(--bg-canvas-deep)] p-5 text-[var(--ink-secondary)]"
              style={{ clipPath: clip }}
            >
              {renderCode(BROKEN, 'text-[var(--ink-primary)] underline decoration-build-heisenbug decoration-wavy underline-offset-4')}
            </motion.div>
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 z-[2] w-px"
              style={{ left: handleLeft, backgroundColor: 'var(--build-heisenbug)' }}
            >
              <span
                className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-[var(--bg-canvas)] font-mono text-[11px] leading-none text-[var(--ink-primary)] shadow-sm transition-transform"
                style={{
                  borderColor: 'var(--build-heisenbug)',
                  transform: sliderFocused ? 'translate(-50%, -50%) scale(1.08)' : 'translate(-50%, -50%) scale(1)',
                }}
              >
                ‹ ›
              </span>
            </motion.div>
            <input
              ref={inputRef}
              type="range"
              min={0}
              max={100}
              step={0.5}
              defaultValue={50}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              aria-label="Compare the scanned code with the repaired code"
              className="absolute inset-0 z-10 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
            />
          </div>
          <p className="mt-3 font-mono text-[10px] tracking-index text-ink-muted">DRAG TO COMPARE</p>
        </div>
      </Reveal>
    </section>
  )
}