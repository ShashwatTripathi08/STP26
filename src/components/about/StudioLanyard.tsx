import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { BadgeCheck, Fingerprint, RotateCcw } from 'lucide-react'
import { ReflectiveCard } from '../ui/ReflectiveCard'
import { useNearViewport } from '../../hooks/useNearViewport'
import { CONTACT_INFO, PORTRAIT_ASSETS } from '../../data/portfolioData'

const CARD_WIDTH = 240
const CARD_HEIGHT = 336
const STRAP_LENGTH = 44
const STAGE_HEIGHT = 414
const CLIP_OFFSET_Y = -CARD_HEIGHT / 2 + 10

interface DragState {
  active: boolean
  pointerId: number
  lastX: number
  lastY: number
  lastTime: number
  vx: number
  vy: number
}

interface PhysicsHandle {
  reset: () => void
  onDragStart: (clientX: number, clientY: number) => void
  onDragMove: (clientX: number, clientY: number, vx: number, vy: number) => void
  onDragEnd: (vx: number, vy: number) => void
}

function buildStrapPath(
  anchorX: number,
  clipX: number,
  clipY: number,
  restLength: number,
): string {
  const dx = clipX - anchorX
  const dy = clipY
  const dist = Math.hypot(dx, dy)
  const slack = Math.max(0, restLength - dist)
  const sag = Math.min(20, slack * 0.52)
  const midX = (anchorX + clipX) / 2 + dx * 0.08
  const midY = dy * 0.52 + sag
  return `M ${anchorX.toFixed(1)} 0 Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${clipX.toFixed(1)} ${clipY.toFixed(1)}`
}

export function StudioLanyard(): ReactElement {
  const reduceMotion = useReducedMotion()
  const { ref: sectionRef, near } = useNearViewport<HTMLDivElement>('200px')
  const stageRef = useRef<HTMLDivElement>(null)
  const badgeRef = useRef<HTMLDivElement>(null)
  const strapPathRef = useRef<SVGPathElement>(null)
  const strapHighlightRef = useRef<SVGPathElement>(null)
  const clipRingRef = useRef<SVGGElement>(null)
  const physicsRef = useRef<PhysicsHandle | null>(null)
  const dragRef = useRef<DragState>({
    active: false,
    pointerId: -1,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    vx: 0,
    vy: 0,
  })
  const [dragging, setDragging] = useState<boolean>(false)
  const [photoFailed, setPhotoFailed] = useState<boolean>(false)

  const physicsActive = near && !reduceMotion

  useEffect(() => {
    if (!physicsActive) {
      return undefined
    }

    const stage = stageRef.current
    const badge = badgeRef.current
    if (!stage || !badge) {
      return undefined
    }

    let cancelled = false
    let rafId = 0
    let resizeObserver: ResizeObserver | null = null
    let cleanupPhysics: (() => void) | null = null

    const init = async (): Promise<void> => {
      const MatterModule = await import('matter-js')
      if (cancelled) {
        return
      }
      const Matter = MatterModule.default ?? MatterModule

      let stageWidth = stage.clientWidth || 360
      let anchorX = stageWidth / 2

      const engine = Matter.Engine.create({
        gravity: { x: 0, y: 1.45, scale: 0.001 },
      })

      const body = Matter.Bodies.rectangle(
        anchorX,
        STRAP_LENGTH + CARD_HEIGHT / 2,
        CARD_WIDTH,
        CARD_HEIGHT,
        {
          frictionAir: 0.036,
          density: 0.0038,
          restitution: 0.32,
          angle: -0.035,
          chamfer: { radius: 22 },
        },
      )
      Matter.Body.setAngularVelocity(body, 0.01)

      const anchorConstraint = Matter.Constraint.create({
        pointA: { x: anchorX, y: 0 },
        bodyB: body,
        pointB: { x: 0, y: CLIP_OFFSET_Y },
        length: STRAP_LENGTH,
        stiffness: 0.25,
        damping: 0.08,
      })

      Matter.Composite.add(engine.world, [body, anchorConstraint])

      const paintTransform = (): void => {
        const bx = body.position.x
        const by = body.position.y
        const angle = body.angle
        const tx = bx - CARD_WIDTH / 2
        const ty = by - CARD_HEIGHT / 2

        badge.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${angle.toFixed(4)}rad)`

        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        const clipX = bx - CLIP_OFFSET_Y * sin
        const clipY = by + CLIP_OFFSET_Y * cos

        const d = buildStrapPath(anchorX, clipX, clipY, STRAP_LENGTH)
        if (strapPathRef.current) {
          strapPathRef.current.setAttribute('d', d)
        }
        if (strapHighlightRef.current) {
          strapHighlightRef.current.setAttribute('d', d)
        }
        if (clipRingRef.current) {
          clipRingRef.current.setAttribute(
            'transform',
            `translate(${clipX.toFixed(1)}, ${clipY.toFixed(1)}) rotate(${((angle * 180) / Math.PI).toFixed(1)})`,
          )
        }
      }

      const handleResize = (): void => {
        stageWidth = stage.clientWidth || 360
        const nextAnchor = stageWidth / 2
        const shift = nextAnchor - anchorX
        anchorX = nextAnchor
        anchorConstraint.pointA = { x: anchorX, y: 0 }
        Matter.Body.setPosition(body, {
          x: body.position.x + shift,
          y: body.position.y,
        })
        paintTransform()
      }

      resizeObserver = new ResizeObserver(handleResize)
      resizeObserver.observe(stage)

      let dragOffsetX = 0
      let dragOffsetY = 0

      physicsRef.current = {
        reset: () => {
          Matter.Body.setPosition(body, {
            x: anchorX + 20,
            y: STRAP_LENGTH + CARD_HEIGHT / 2 - 6,
          })
          Matter.Body.setVelocity(body, { x: -2.8, y: 0 })
          Matter.Body.setAngle(body, 0.12)
          Matter.Body.setAngularVelocity(body, -0.022)
        },
        onDragStart: (clientX: number, clientY: number) => {
          const rect = stage.getBoundingClientRect()
          const localX = clientX - rect.left
          const localY = clientY - rect.top
          dragOffsetX = localX - body.position.x
          dragOffsetY = localY - body.position.y
          Matter.Body.setVelocity(body, { x: 0, y: 0 })
          Matter.Body.setAngularVelocity(body, 0)
        },
        onDragMove: (clientX: number, clientY: number, vx: number, vy: number) => {
          const rect = stage.getBoundingClientRect()
          const localX = clientX - rect.left
          const localY = clientY - rect.top
          const maxPullX = Math.max(96, stageWidth * 0.42)
          const targetX = Math.max(
            anchorX - maxPullX,
            Math.min(anchorX + maxPullX, localX - dragOffsetX),
          )
          const targetY = Math.max(
            CARD_HEIGHT * 0.5 + 12,
            Math.min(STAGE_HEIGHT - CARD_HEIGHT * 0.22, localY - dragOffsetY),
          )
          Matter.Body.setPosition(body, { x: targetX, y: targetY })
          Matter.Body.setVelocity(body, { x: vx * 0.18, y: vy * 0.18 })
          const pullAngle = Math.max(-0.42, Math.min(0.42, ((targetX - anchorX) / 240) * -0.5))
          Matter.Body.setAngle(body, body.angle + (pullAngle - body.angle) * 0.16)
        },
        onDragEnd: (vx: number, vy: number) => {
          const clampedVx = Math.max(-18, Math.min(18, vx * 0.68))
          const clampedVy = Math.max(-14, Math.min(14, vy * 0.5))
          Matter.Body.setVelocity(body, { x: clampedVx, y: clampedVy })
          Matter.Body.setAngularVelocity(body, -clampedVx * 0.005)
        },
      }

      paintTransform()

      let lastNow = performance.now()
      const tick = (now: number): void => {
        if (cancelled) {
          return
        }
        const dt = Math.min(32, Math.max(8, now - lastNow))
        lastNow = now

        if (!document.hidden) {
          if (!dragRef.current.active) {
            const gentleTorque = -body.angle * 0.00018
            Matter.Body.setAngularVelocity(body, body.angularVelocity + gentleTorque)
            Matter.Engine.update(engine, dt)
          }
          paintTransform()
        }

        rafId = window.requestAnimationFrame(tick)
      }

      rafId = window.requestAnimationFrame(tick)

      cleanupPhysics = () => {
        window.cancelAnimationFrame(rafId)
        physicsRef.current = null
        Matter.Composite.clear(engine.world, false)
        Matter.Engine.clear(engine)
      }
    }

    void init()

    return () => {
      cancelled = true
      window.cancelAnimationFrame(rafId)
      if (resizeObserver) {
        resizeObserver.disconnect()
      }
      if (cleanupPhysics) {
        cleanupPhysics()
      }
    }
  }, [physicsActive])

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): void => {
      if (!physicsActive || !physicsRef.current) {
        return
      }
      if (event.button !== 0 && event.pointerType === 'mouse') {
        return
      }
      event.currentTarget.setPointerCapture(event.pointerId)
      dragRef.current = {
        active: true,
        pointerId: event.pointerId,
        lastX: event.clientX,
        lastY: event.clientY,
        lastTime: performance.now(),
        vx: 0,
        vy: 0,
      }
      setDragging(true)
      physicsRef.current.onDragStart(event.clientX, event.clientY)
    },
    [physicsActive],
  )

  const handlePointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>): void => {
    const drag = dragRef.current
    if (!drag.active || drag.pointerId !== event.pointerId || !physicsRef.current) {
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
    physicsRef.current.onDragMove(event.clientX, event.clientY, drag.vx, drag.vy)
  }, [])

  const finishDrag = useCallback((event: ReactPointerEvent<HTMLDivElement>): void => {
    const drag = dragRef.current
    if (!drag.active || drag.pointerId !== event.pointerId) {
      return
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    drag.active = false
    setDragging(false)
    if (physicsRef.current) {
      physicsRef.current.onDragEnd(drag.vx, drag.vy)
    }
  }, [])

  const handleReset = useCallback((): void => {
    physicsRef.current?.reset()
  }, [])

  const cardNode = (
    <ReflectiveCard
      name={CONTACT_INFO.name}
      role="Computer Engineering · AI & ML"
      badge="Builder"
      status="Building"
      idLabel="Based in"
      idValue={CONTACT_INFO.city}
      width={CARD_WIDTH}
      height={CARD_HEIGHT}
      className="group"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] leading-none">
          <span className="inline-flex items-center gap-1 font-sans font-medium [color:var(--rc-ink)]">
            <BadgeCheck size={13} strokeWidth={1.9} aria-hidden="true" />
            Builder
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] [color:var(--rc-muted)]">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: 'var(--rc-status)' }}
            />
            Building
          </span>
        </div>

        <div
          className="relative mt-2.5 aspect-[4/3] w-full overflow-hidden rounded-[12px]"
          style={{
            boxShadow:
              'inset 0 0 0 1px var(--rc-rim), inset 0 1px 0 var(--rc-rim-highlight), 0 6px 14px -10px rgba(0,0,0,0.45)',
            backgroundColor: 'var(--rc-base)',
          }}
        >
          {photoFailed ? (
            <div className="flex h-full w-full items-center justify-center">
              <span className="font-sculpt text-3xl font-extrabold tracking-sculpt [color:var(--rc-muted)]">
                ST
              </span>
            </div>
          ) : (
            <img
              src={PORTRAIT_ASSETS.studioIdPhoto}
              alt="Shashwat Tripathi studio pass portrait"
              draggable={false}
              decoding="async"
              onError={() => setPhotoFailed(true)}
              className="h-full w-full select-none object-cover object-top grayscale-[80%] contrast-[1.06] transition-[filter,transform] duration-500 ease-out group-hover:scale-[1.03] group-hover:grayscale-0"
            />
          )}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              boxShadow: 'inset 0 0 0 1px var(--rc-rim), inset 0 1px 0 var(--rc-rim-highlight)',
            }}
          />
        </div>

        <div className="mt-auto pt-3">
          <h3 className="m-0 font-sans text-[17px] font-semibold leading-[1.15] tracking-[-0.02em] [color:var(--rc-ink)]">
            {CONTACT_INFO.name}
          </h3>
          <p className="mt-1 font-sans text-[11px] leading-[1.3] [color:var(--rc-muted)]">
            Computer Engineering · AI &amp; ML
          </p>
        </div>

        <div
          className="mt-2.5 flex items-end justify-between gap-3 pt-2"
          style={{ borderTop: '1px solid var(--rc-rim)' }}
        >
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] [color:var(--rc-muted)]">
              Based in
            </span>
            <span className="truncate font-mono text-[11px] leading-[1.3] tracking-[0.02em] [color:var(--rc-ink)]">
              {CONTACT_INFO.city}
            </span>
          </div>
          <span
            aria-hidden="true"
            className="relative flex h-7 w-7 flex-none items-center justify-center"
            style={{
              borderRadius: '8px',
              background: 'var(--rc-tile)',
              boxShadow:
                'var(--rc-tile-shadow), inset 0 0 0 1px var(--rc-tile-edge), inset 0 1px 0 var(--rc-tile-highlight)',
              color: 'var(--rc-muted)',
            }}
          >
            <Fingerprint size={14} strokeWidth={1.7} />
          </span>
        </div>
      </div>
    </ReflectiveCard>
  )

  if (!physicsActive) {
    return (
      <div ref={sectionRef} className="flex flex-col items-center">
        <div className="flex h-10 w-5 flex-col items-center" aria-hidden="true">
          <span className="h-full w-2.5 border-x border-line-hairline bg-inverted/90" />
          <span className="h-2.5 w-4 rounded-b-sm border border-line-strong bg-elevated" />
        </div>
        <div className="relative flex justify-center">{cardNode}</div>
      </div>
    )
  }

  return (
    <div ref={sectionRef} className="relative mx-auto w-full max-w-[440px] select-none">
      <div
        ref={stageRef}
        className="relative w-full overflow-x-clip overflow-y-visible"
        style={{ height: STAGE_HEIGHT }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 z-20 h-2.5 w-7 -translate-x-1/2 rounded-b-md border border-t-0 border-line-strong bg-inverted"
        />

        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
        >
          <path
            ref={strapPathRef}
            d={`M 220 0 Q 220 ${STRAP_LENGTH * 0.5} 220 ${STRAP_LENGTH + 10}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={11}
            strokeLinecap="butt"
            className="text-ink"
          />
          <path
            ref={strapHighlightRef}
            d={`M 220 0 Q 220 ${STRAP_LENGTH * 0.5} 220 ${STRAP_LENGTH + 10}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeDasharray="5 5"
            className="text-ink-inverted/30"
          />
          <g ref={clipRingRef} transform={`translate(220, ${STRAP_LENGTH + 10})`}>
            <rect
              x={-9}
              y={-7}
              width={18}
              height={10}
              rx={2.5}
              fill="var(--bg-elevated)"
              stroke="var(--border-strong)"
              strokeWidth={1.5}
            />
            <circle
              cx={0}
              cy={4}
              r={3.5}
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth={1.5}
            />
          </g>
        </svg>

        <div
          ref={badgeRef}
          data-cursor="drag"
          data-cursor-label={dragging ? 'Release' : 'Drag'}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className="absolute left-0 top-0 z-20 touch-none will-change-transform"
          style={{
            width: CARD_WIDTH,
            height: CARD_HEIGHT,
            transform: `translate3d(100px, ${STRAP_LENGTH}px, 0)`,
            transformOrigin: '50% 50%',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[7px] z-30 h-[7px] w-9 -translate-x-1/2 rounded-full border border-line-strong/40 bg-canvas"
          />
          <div className={dragging ? 'pointer-events-none' : ''}>{cardNode}</div>
        </div>
      </div>

      <div className="mt-1 flex items-center justify-center gap-3">
        <span className="font-mono text-[10px] tracking-index text-ink-muted">
          {dragging ? 'RELEASE TO SWING' : 'DRAG OR PULL'}
        </span>
        <button
          type="button"
          onClick={handleReset}
          data-cursor="link"
          className="inline-flex items-center gap-1 rounded-full border border-line-hairline px-2.5 py-1 font-sans text-[11px] font-medium text-ink-secondary transition-colors hover:border-line-strong hover:bg-surface hover:text-ink"
        >
          <RotateCcw size={11} aria-hidden="true" />
          Swing
        </button>
      </div>
    </div>
  )
}
