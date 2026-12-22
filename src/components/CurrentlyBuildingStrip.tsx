import { useRef, useState } from 'react'
import type { PointerEvent, ReactElement } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { CURRENTLY_BUILDING } from '../data/portfolioData'
import { usePointerFine } from '../hooks/usePointerFine'
import type { CurrentlyBuildingItem } from '../types/portfolio'
import { TransitionLink } from './TransitionLink'
import { EncryptedText } from './ui/EncryptedText'

const TILT_SPRING = { stiffness: 260, damping: 24, mass: 0.6 }
const MAX_TILT = 4.5

interface BuildingCardProps {
  item: CurrentlyBuildingItem
  pointerFine: boolean
  reduceMotion: boolean
}

function BuildingCard({ item, pointerFine, reduceMotion }: BuildingCardProps): ReactElement {
  const cardRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState<boolean>(false)
  const [decodeRun, setDecodeRun] = useState<number>(0)

  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  const scale = useMotionValue(1)
  const sheenX = useMotionValue(50)
  const sheenY = useMotionValue(50)

  const springRotateX = useSpring(rotateX, TILT_SPRING)
  const springRotateY = useSpring(rotateY, TILT_SPRING)
  const springScale = useSpring(scale, TILT_SPRING)
  const springSheenX = useSpring(sheenX, TILT_SPRING)
  const springSheenY = useSpring(sheenY, TILT_SPRING)

  const sheenBackground = useMotionTemplate`radial-gradient(240px circle at ${springSheenX}% ${springSheenY}%, color-mix(in srgb, ${item.accent} 16%, transparent), color-mix(in srgb, var(--ink-primary) 6%, transparent) 42%, transparent 72%)`
  const edgeGlare = useMotionTemplate`radial-gradient(180px circle at ${springSheenX}% ${springSheenY}%, rgba(255, 255, 255, 0.22), transparent 68%)`

  const interactive = pointerFine && !reduceMotion

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    if (!interactive || !cardRef.current) {
      return
    }
    const rect = cardRef.current.getBoundingClientRect()
    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    rotateX.set((0.5 - py) * 2 * MAX_TILT)
    rotateY.set((px - 0.5) * 2 * MAX_TILT)
    sheenX.set(px * 100)
    sheenY.set(py * 100)
  }

  const handlePointerEnter = (): void => {
    if (!pointerFine) {
      return
    }
    setHovered(true)
    setDecodeRun((current) => current + 1)
    if (interactive) {
      scale.set(1.015)
    }
  }

  const handlePointerLeave = (): void => {
    setHovered(false)
    rotateX.set(0)
    rotateY.set(0)
    scale.set(1)
    sheenX.set(50)
    sheenY.set(50)
  }

  const statusLabel =
    pointerFine && decodeRun > 0 ? (
      <EncryptedText
        key={decodeRun}
        text="IN PROGRESS"
        trigger="mount"
        revealDelayMs={28}
        flipDelayMs={26}
        className="font-mono text-[11px] tracking-index text-ink-muted"
        encryptedClassName="text-ink-muted/60"
      />
    ) : (
      <span className="font-mono text-[11px] tracking-index text-ink-muted">IN PROGRESS</span>
    )

  const content = (
    <>
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: sheenBackground,
        }}
      />
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-soft-light transition-opacity duration-300"
        style={{
          opacity: hovered && interactive ? 1 : 0,
          background: edgeGlare,
        }}
      />
      <span className="relative z-10 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full transition-transform duration-300 group-hover/item:scale-125"
            style={{ backgroundColor: item.accent }}
          />
          {statusLabel}
        </span>
        {item.slug ? (
          <ArrowUpRight
            size={14}
            strokeWidth={1.8}
            aria-hidden="true"
            className="text-ink-muted transition-transform duration-300 group-hover/item:-translate-y-0.5 group-hover/item:translate-x-0.5 group-hover/item:text-ink"
          />
        ) : null}
      </span>
      <span className="relative z-10 font-display text-xl font-semibold leading-tight text-ink">
        {item.title}
      </span>
      <span className="relative z-10 font-sans text-sm leading-relaxed text-ink-secondary">
        {item.note}
      </span>
    </>
  )

  const linkClasses =
    'group/item relative flex h-full w-full flex-col gap-2 overflow-hidden p-5 focus-visible:outline-2 focus-visible:outline-offset-[-2px]'

  return (
    <div
      ref={cardRef}
      className={
        'relative border-t border-line-hairline md:border-l md:border-t-0 ' +
        (hovered ? 'z-20' : 'z-0')
      }
      style={{ perspective: interactive ? 900 : undefined }}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <motion.div
        className="relative h-full w-full will-change-transform"
        style={
          interactive
            ? {
                rotateX: springRotateX,
                rotateY: springRotateY,
                scale: springScale,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
      >
        {item.slug ? (
          <TransitionLink
            to={'/projects/' + item.slug}
            className={linkClasses}
            holdKey={'building-' + item.id}
            strength={0.35}
          >
            {content}
          </TransitionLink>
        ) : (
          <div className={linkClasses}>{content}</div>
        )}
      </motion.div>
    </div>
  )
}

export function CurrentlyBuildingStrip(): ReactElement {
  const pointerFine = usePointerFine()
  const reduceMotion = useReducedMotion() ?? false

  return (
    <section aria-label="Currently building" className="border-y border-line-hairline">
      <div className="grid md:grid-cols-[11rem_1fr_1fr_1fr]">
        <div className="flex items-center gap-2 p-5 font-mono text-[11px] tracking-index text-ink-muted">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
          </span>
          NOW BUILDING
        </div>

        {CURRENTLY_BUILDING.map((item) => (
          <BuildingCard
            key={item.id}
            item={item}
            pointerFine={pointerFine}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
    </section>
  )
}