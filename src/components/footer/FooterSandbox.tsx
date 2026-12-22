import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import type { Body as MatterBody } from 'matter-js'
import { ExternalLink, TransitionLink } from '../TransitionLink'
import { CONTACT_INFO, SANDBOX_TAGS } from '../../data/portfolioData'
import { useMumbaiClock } from '../../hooks/useMumbaiClock'
import { useNearViewport } from '../../hooks/useNearViewport'
import type { RoutePath, SandboxTag } from '../../types/portfolio'

interface PillSize {
  width: number
  height: number
  fontClass: string
  padClass: string
}

function measurePill(tag: SandboxTag): PillSize {
  const height = tag.weight === 3 ? 46 : tag.weight === 2 ? 40 : 36
  const charUnit = tag.weight === 3 ? 10.6 : tag.weight === 2 ? 9.4 : 8.6
  const paddingX = tag.weight === 3 ? 44 : tag.weight === 2 ? 36 : 32
  const width = Math.max(66, Math.round(tag.label.length * charUnit + paddingX))
  const fontClass =
    tag.weight === 3
      ? 'text-sm font-semibold'
      : tag.weight === 2
        ? 'text-xs font-medium'
        : 'text-[11px] font-medium'
  const padClass = tag.weight === 3 ? 'px-5' : tag.weight === 2 ? 'px-4' : 'px-3.5'
  return { width, height, fontClass, padClass }
}

const FOOTER_LINKS: { to: RoutePath; label: string }[] = [
  { to: '/', label: 'Gallery' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/lab', label: 'Lab' },
  { to: '/connect', label: 'Connect' },
]

interface DragInfo {
  index: number
  pointerId: number
  lastX: number
  lastY: number
  lastTime: number
  vx: number
  vy: number
}

interface SandboxHandle {
  dropAgain: () => void
  startDrag: (index: number, clientX: number, clientY: number) => void
  moveDrag: (clientX: number, clientY: number, vx: number, vy: number) => void
  endDrag: (vx: number, vy: number) => void
}

const ARENA_HEIGHT = 270
const WALL_THICKNESS = 80

export function FooterSandbox(): ReactElement {
  const clock = useMumbaiClock()
  const reduceMotion = useReducedMotion()
  const { ref: footerRef, near } = useNearViewport<HTMLElement>('280px')
  const arenaRef = useRef<HTMLDivElement>(null)
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([])
  const sandboxRef = useRef<SandboxHandle | null>(null)
  const dragRef = useRef<DragInfo>({
    index: -1,
    pointerId: -1,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    vx: 0,
    vy: 0,
  })
  const [physicsReady, setPhysicsReady] = useState<boolean>(false)
  const [activeIndex, setActiveIndex] = useState<number>(-1)

  const shouldRunPhysics = near && !reduceMotion

  useEffect(() => {
    if (!shouldRunPhysics) {
      setPhysicsReady(false)
      return undefined
    }

    const arena = arenaRef.current
    if (!arena) {
      return undefined
    }

    let cancelled = false
    let rafId = 0
    let resizeObserver: ResizeObserver | null = null
    let cleanup: (() => void) | null = null

    const start = async (): Promise<void> => {
      const MatterModule = await import('matter-js')
      if (cancelled) {
        return
      }
      const Matter = MatterModule.default ?? MatterModule

      let width = Math.max(300, arena.clientWidth || 800)
      const engine = Matter.Engine.create({
        gravity: { x: 0, y: 1.3, scale: 0.001 },
      })

      const makeWalls = (w: number): MatterBody[] => [
        Matter.Bodies.rectangle(w / 2, ARENA_HEIGHT + WALL_THICKNESS / 2, w + 400, WALL_THICKNESS, {
          isStatic: true,
          restitution: 0.35,
          friction: 0.6,
        }),
        Matter.Bodies.rectangle(-WALL_THICKNESS / 2, ARENA_HEIGHT / 2, WALL_THICKNESS, ARENA_HEIGHT * 3, {
          isStatic: true,
          restitution: 0.4,
        }),
        Matter.Bodies.rectangle(w + WALL_THICKNESS / 2, ARENA_HEIGHT / 2, WALL_THICKNESS, ARENA_HEIGHT * 3, {
          isStatic: true,
          restitution: 0.4,
        }),
        Matter.Bodies.rectangle(w / 2, -WALL_THICKNESS * 2, w + 400, WALL_THICKNESS, {
          isStatic: true,
          restitution: 0.2,
        }),
      ]

      let walls = makeWalls(width)
      const sizes = SANDBOX_TAGS.map(measurePill)

      const spawnPositions = (w: number): { x: number; y: number; angle: number }[] => {
        const columns = Math.max(2, Math.floor(w / 140))
        return SANDBOX_TAGS.map((_, index) => {
          const col = index % columns
          const row = Math.floor(index / columns)
          const cellWidth = Math.max(90, (w - 80) / columns)
          const x = 40 + cellWidth * (col + 0.5) + (Math.random() - 0.5) * 28
          const y = -28 - row * 56 - Math.random() * 26
          const angle = (Math.random() - 0.5) * 0.42
          return { x: Math.max(48, Math.min(w - 48, x)), y, angle }
        })
      }

      const initialSpots = spawnPositions(width)
      const bodies = SANDBOX_TAGS.map((_, index) => {
        const size = sizes[index]
        const spot = initialSpots[index]
        return Matter.Bodies.rectangle(spot.x, spot.y, size.width, size.height, {
          chamfer: { radius: Math.round(size.height / 2) },
          restitution: 0.42,
          friction: 0.45,
          frictionAir: 0.018,
          density: 0.002 + SANDBOX_TAGS[index].weight * 0.0006,
          angle: spot.angle,
        })
      })

      Matter.Composite.add(engine.world, [...walls, ...bodies])

      const paint = (): void => {
        for (let i = 0; i < bodies.length; i += 1) {
          const el = pillRefs.current[i]
          if (!el) {
            continue
          }
          const body = bodies[i]
          const size = sizes[i]
          const tx = body.position.x - size.width / 2
          const ty = body.position.y - size.height / 2
          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${body.angle.toFixed(3)}rad)`
        }
      }

      const dropAgain = (): void => {
        const nextWidth = Math.max(300, arena.clientWidth || width)
        const spots = spawnPositions(nextWidth)
        bodies.forEach((body, index) => {
          const spot = spots[index]
          Matter.Body.setPosition(body, { x: spot.x, y: spot.y })
          Matter.Body.setVelocity(body, { x: (Math.random() - 0.5) * 4, y: 1.5 + Math.random() * 2 })
          Matter.Body.setAngle(body, spot.angle)
          Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.08)
        })
      }

      let dragOffsetX = 0
      let dragOffsetY = 0
      let draggedBody: MatterBody | null = null

      sandboxRef.current = {
        dropAgain,
        startDrag: (index: number, clientX: number, clientY: number) => {
          const body = bodies[index]
          if (!body) {
            return
          }
          draggedBody = body
          const rect = arena.getBoundingClientRect()
          dragOffsetX = clientX - rect.left - body.position.x
          dragOffsetY = clientY - rect.top - body.position.y
          Matter.Body.setVelocity(body, { x: 0, y: 0 })
          Matter.Body.setAngularVelocity(body, 0)
        },
        moveDrag: (clientX: number, clientY: number, vx: number, vy: number) => {
          if (!draggedBody) {
            return
          }
          const rect = arena.getBoundingClientRect()
          const targetX = Math.max(32, Math.min(width - 32, clientX - rect.left - dragOffsetX))
          const targetY = Math.max(20, Math.min(ARENA_HEIGHT - 16, clientY - rect.top - dragOffsetY))
          Matter.Body.setPosition(draggedBody, { x: targetX, y: targetY })
          Matter.Body.setVelocity(draggedBody, { x: vx * 0.25, y: vy * 0.25 })
        },
        endDrag: (vx: number, vy: number) => {
          if (!draggedBody) {
            return
          }
          const clampedVx = Math.max(-24, Math.min(24, vx * 0.85))
          const clampedVy = Math.max(-22, Math.min(18, vy * 0.72))
          Matter.Body.setVelocity(draggedBody, { x: clampedVx, y: clampedVy })
          Matter.Body.setAngularVelocity(draggedBody, clampedVx * 0.008)
          draggedBody = null
        },
      }

      const handleResize = (): void => {
        const nextWidth = Math.max(300, arena.clientWidth || width)
        if (Math.abs(nextWidth - width) < 4) {
          return
        }
        width = nextWidth
        Matter.Composite.remove(engine.world, walls)
        walls = makeWalls(width)
        Matter.Composite.add(engine.world, walls)
        bodies.forEach((body, index) => {
          const halfW = sizes[index].width / 2
          if (body.position.x > width - halfW) {
            Matter.Body.setPosition(body, {
              x: Math.max(halfW, width - halfW - 6),
              y: body.position.y,
            })
          }
        })
      }

      resizeObserver = new ResizeObserver(handleResize)
      resizeObserver.observe(arena)

      setPhysicsReady(true)
      paint()

      let lastNow = performance.now()
      const tick = (now: number): void => {
        if (cancelled) {
          return
        }
        const dt = Math.min(32, Math.max(8, now - lastNow))
        lastNow = now
        if (!document.hidden) {
          Matter.Engine.update(engine, dt)
          paint()
        }
        rafId = window.requestAnimationFrame(tick)
      }
      rafId = window.requestAnimationFrame(tick)

      cleanup = () => {
        window.cancelAnimationFrame(rafId)
        sandboxRef.current = null
        Matter.Composite.clear(engine.world, false)
        Matter.Engine.clear(engine)
      }
    }

    void start()

    return () => {
      cancelled = true
      window.cancelAnimationFrame(rafId)
      if (resizeObserver) {
        resizeObserver.disconnect()
      }
      if (cleanup) {
        cleanup()
      }
    }
  }, [shouldRunPhysics])

  const handlePillDown = useCallback(
    (index: number) => (event: ReactPointerEvent<HTMLButtonElement>): void => {
      if (!physicsReady || !sandboxRef.current) {
        return
      }
      if (event.button !== 0 && event.pointerType === 'mouse') {
        return
      }
      event.currentTarget.setPointerCapture(event.pointerId)
      dragRef.current = {
        index,
        pointerId: event.pointerId,
        lastX: event.clientX,
        lastY: event.clientY,
        lastTime: performance.now(),
        vx: 0,
        vy: 0,
      }
      setActiveIndex(index)
      sandboxRef.current.startDrag(index, event.clientX, event.clientY)
    },
    [physicsReady],
  )

  const handlePillMove = useCallback((event: ReactPointerEvent<HTMLButtonElement>): void => {
    const drag = dragRef.current
    if (drag.index < 0 || drag.pointerId !== event.pointerId || !sandboxRef.current) {
      return
    }
    const now = performance.now()
    const dt = Math.max(8, now - drag.lastTime)
    const vx = ((event.clientX - drag.lastX) / dt) * 16
    const vy = ((event.clientY - drag.lastY) / dt) * 16
    drag.vx = drag.vx * 0.4 + vx * 0.6
    drag.vy = drag.vy * 0.4 + vy * 0.6
    drag.lastX = event.clientX
    drag.lastY = event.clientY
    drag.lastTime = now
    sandboxRef.current.moveDrag(event.clientX, event.clientY, drag.vx, drag.vy)
  }, [])

  const finishPillDrag = useCallback((event: ReactPointerEvent<HTMLButtonElement>): void => {
    const drag = dragRef.current
    if (drag.index < 0 || drag.pointerId !== event.pointerId) {
      return
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    drag.index = -1
    setActiveIndex(-1)
    sandboxRef.current?.endDrag(drag.vx, drag.vy)
  }, [])

  const handleDropAgain = useCallback((): void => {
    sandboxRef.current?.dropAgain()
  }, [])

  return (
    <footer
      ref={footerRef}
      aria-label="Site footer"
      className="relative z-10 mt-20 overflow-x-clip border-t border-line-hairline bg-canvas-deep/55 pb-[max(6.5rem,calc(env(safe-area-inset-bottom)+5.5rem))] pt-12"
    >
      <div className="mx-auto w-full max-w-stage px-[var(--page-gutter)]">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
          <div>
            <p className="font-mono text-[10px] tracking-index text-ink-muted">
              TOOLBOX SANDBOX · {physicsReady ? 'DRAG OR THROW' : 'TOOLS & LANGUAGES'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDropAgain}
            disabled={!physicsReady}
            data-cursor="link"
            className="inline-flex items-center gap-1.5 rounded-full border border-line-hairline bg-canvas/80 px-3.5 py-1.5 font-mono text-[10px] tracking-index text-ink-secondary transition-colors hover:border-line-strong hover:text-ink disabled:cursor-default disabled:opacity-45"
          >
            <RotateCcw size={11} aria-hidden="true" />
            DROP AGAIN
          </button>
        </div>

        <div
          ref={arenaRef}
          className="relative w-full overflow-hidden rounded-2xl border border-line-hairline bg-surface/65"
          style={{ minHeight: physicsReady ? ARENA_HEIGHT : undefined, height: physicsReady ? ARENA_HEIGHT : undefined }}
        >
          <span aria-hidden="true" className="crop-mark left-2 top-2 opacity-40" />
          <span aria-hidden="true" className="crop-mark right-2 top-2 opacity-40" />

          {physicsReady ? (
            SANDBOX_TAGS.map((tag, index) => {
              const size = measurePill(tag)
              const isHeld = activeIndex === index
              const toneClass =
                tag.weight === 3
                  ? 'border-line-strong bg-inverted text-ink-inverted'
                  : tag.weight === 2
                    ? 'border-line-strong/40 bg-elevated text-ink'
                    : 'border-line-hairline bg-canvas text-ink-secondary'

              return (
                <button
                  key={tag.id}
                  ref={(node) => {
                    pillRefs.current[index] = node
                  }}
                  type="button"
                  data-cursor="drag"
                  data-cursor-label={isHeld ? 'Throw' : 'Drag'}
                  onPointerDown={handlePillDown(index)}
                  onPointerMove={handlePillMove}
                  onPointerUp={finishPillDrag}
                  onPointerCancel={finishPillDrag}
                  className={
                    'absolute left-0 top-0 inline-flex select-none touch-none items-center justify-center whitespace-nowrap rounded-full border font-display tracking-tight will-change-transform ' +
                    toneClass +
                    ' ' +
                    size.fontClass +
                    ' ' +
                    size.padClass +
                    (isHeld ? ' z-20 shadow-lg' : ' z-10')
                  }
                  style={{ width: size.width, height: size.height }}
                >
                  {tag.label}
                </button>
              )
            })
          ) : (
            <ul className="flex flex-wrap items-center justify-center gap-2.5 px-6 py-12">
              {SANDBOX_TAGS.map((tag) => {
                const toneClass =
                  tag.weight === 3
                    ? 'border-line-strong bg-inverted text-ink-inverted'
                    : tag.weight === 2
                      ? 'border-line-strong/40 bg-elevated text-ink'
                      : 'border-line-hairline bg-canvas text-ink-secondary'
                return (
                  <li key={tag.id}>
                    <span
                      className={
                        'inline-flex items-center rounded-full border px-4 py-2 font-display text-xs font-medium ' +
                        toneClass
                      }
                    >
                      {tag.label}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="mt-12 overflow-hidden border-b border-line-hairline px-2 pb-6 text-center">
          <p
            aria-hidden="true"
            className="select-none whitespace-nowrap font-sculpt text-[clamp(2.2rem,9.6vw,10.2rem)] font-extrabold uppercase leading-[0.86] tracking-sculpt text-ink"
          >
            SHASHWAT
          </p>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-end">
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] tracking-index text-ink-secondary">
              {FOOTER_LINKS.map((item) => (
                <li key={item.to}>
                  <TransitionLink
                    to={item.to}
                    className="transition-colors hover:text-ink"
                  >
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
            <li>
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="transition-colors hover:text-ink"
              >
                EMAIL
              </a>
            </li>
          </ul>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line-hairline pt-6 font-mono text-[10px] tracking-index text-ink-muted">
          <span>© 2026 {CONTACT_INFO.name} · Mumbai</span>
          <span>{CONTACT_INFO.coords}</span>
        </div>
      </div>
    </footer>
  )
}
