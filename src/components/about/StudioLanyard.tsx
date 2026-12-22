import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { ReflectiveCard } from '../ui/ReflectiveCard'
import { useNearViewport } from '../../hooks/useNearViewport'
import { CONTACT_INFO } from '../../data/portfolioData'

const CARD_WIDTH = 280
const CARD_HEIGHT = 420
const STRAP_LENGTH = 84
const STAGE_HEIGHT = 560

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
  const sag = Math.min(28, slack * 0.55)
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
      const clipOffsetY = -CARD_HEIGHT / 2 + 12

      const engine = Matter.Engine.create({
        gravity: { x: 0, y: 1.45, scale: 0.001 },
      })

      const body = Matter.Bodies.rectangle(
        anchorX,
        STRAP_LENGTH + CARD_HEIGHT / 2,
        CARD_WIDTH,
        CARD_HEIGHT,
        {
          frictionAir: 0.032,
          density: 0.0038,
          restitution: 0.35,
          angle: -0.04,
          chamfer: { radius: 24 },
        },
      )
      Matter.Body.setAngularVelocity(body, 0.012)

      const anchorConstraint = Matter.Constraint.create({
        pointA: { x: anchorX, y: 0 },
        bodyB: body,
        pointB: { x: 0, y: clipOffsetY },
        length: STRAP_LENGTH,
        stiffness: 0.24,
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
        const clipX = bx - clipOffsetY * sin
        const clipY = by + clipOffsetY * cos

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
            x: anchorX + 26,
            y: STRAP_LENGTH + CARD_HEIGHT / 2 - 8,
          })
          Matter.Body.setVelocity(body, { x: -3.2, y: 0 })
          Matter.Body.setAngle(body, 0.14)
          Matter.Body.setAngularVelocity(body, -0.025)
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
          const maxPullX = Math.max(120, stageWidth * 0.48)
          const targetX = Math.max(
            anchorX - maxPullX,
            Math.min(anchorX + maxPullX, localX - dragOffsetX),
          )
          const targetY = Math.max(
            CARD_HEIGHT * 0.5 + 16,
            Math.min(STAGE_HEIGHT - CARD_HEIGHT * 0.18, localY - dragOffsetY),
          )
          Matter.Body.setPosition(body, { x: targetX, y: targetY })
          Matter.Body.setVelocity(body, { x: vx * 0.18, y: vy * 0.18 })
          const pullAngle = Math.max(-0.48, Math.min(0.48, ((targetX - anchorX) / 280) * -0.55))
          Matter.Body.setAngle(body, body.angle + (pullAngle - body.angle) * 0.16)
        },
        onDragEnd: (vx: number, vy: number) => {
          const clampedVx = Math.max(-22, Math.min(22, vx * 0.72))
          const clampedVy = Math.max(-18, Math.min(18, vy * 0.55))
          Matter.Body.setVelocity(body, { x: clampedVx, y: clampedVy })
          Matter.Body.setAngularVelocity(body, -clampedVx * 0.0055)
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
      idValue="Mumbai, India"
      width={CARD_WIDTH}
      height={CARD_HEIGHT}
    />
  )

  if (!physicsActive) {
    return (
      <div ref={sectionRef} className="flex flex-col items-center gap-5 py-8">
        <div className="flex h-16 w-5 flex-col items-center">
          <span className="h-full w-3 rounded-t-sm border-x border-line-hairline bg-inverted/90" />
          <span className="h-3 w-5 rounded-b-sm border border-line-strong bg-elevated" />
        </div>
        <div className="relative flex justify-center">
          {cardNode}
        </div>
        <p className="font-mono text-[10px] tracking-index text-ink-muted">STUDIO PASS · MUMBAI</p>
      </div>
    )
  }

  return (
    <div ref={sectionRef} className="relative w-full select-none">
      <div className="flex items-center justify-between border-b border-line-hairline pb-3">
        <span className="font-mono text-[10px] tracking-index text-ink-muted">
          {dragging ? 'HOLDING PASS · RELEASE TO FLICK' : 'DRAG OR FLICK THE PASS'}
        </span>
        <button
          type="button"
          onClick={handleReset}
          data-cursor="link"
          className="inline-flex items-center gap-1.5 rounded-full border border-line-hairline px-3 py-1 font-mono text-[10px] tracking-index text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
        >
          <RotateCcw size={11} aria-hidden="true" />
          SWING
        </button>
      </div>

      <div
        ref={stageRef}
        className="relative w-full overflow-x-clip overflow-y-visible"
        style={{ height: STAGE_HEIGHT }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 z-20 h-3 w-8 -translate-x-1/2 rounded-b-md border border-t-0 border-line-strong bg-inverted"
        />

        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
        >
          <path
            ref={strapPathRef}
            d={`M 180 0 Q 180 ${STRAP_LENGTH * 0.5} 180 ${STRAP_LENGTH + 12}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={14}
            strokeLinecap="butt"
            className="text-ink"
          />
          <path
            ref={strapHighlightRef}
            d={`M 180 0 Q 180 ${STRAP_LENGTH * 0.5} 180 ${STRAP_LENGTH + 12}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeDasharray="6 6"
            className="text-ink-inverted/30"
          />
          <g ref={clipRingRef} transform={`translate(180, ${STRAP_LENGTH + 12})`}>
            <rect
              x={-11}
              y={-9}
              width={22}
              height={12}
              rx={3}
              fill="var(--bg-elevated)"
              stroke="var(--border-strong)"
              strokeWidth={1.5}
            />
            <circle
              cx={0}
              cy={5}
              r={4.5}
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
            transformOrigin: '50% 50%',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-2.5 z-30 h-2.5 w-11 -translate-x-1/2 rounded-full border border-line-strong/40 bg-canvas"
          />
          <div className={dragging ? 'pointer-events-none' : ''}>{cardNode}</div>
        </div>
      </div>
    </div>
  )
}
