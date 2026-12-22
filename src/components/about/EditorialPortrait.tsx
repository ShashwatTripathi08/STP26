import { useCallback, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'

export interface EditorialPortraitProps {
  src: string
  alt: string
  className?: string
  lensRadius?: number
}

const TILT_SPRING = { stiffness: 180, damping: 24, mass: 0.7 }
const LENS_SPRING = { stiffness: 260, damping: 30, mass: 0.55 }
const RADIUS_SPRING = { stiffness: 220, damping: 28, mass: 0.6 }
const MAX_TILT_DEG = 3

const PORTRAIT_FRAME_STYLE = {
  transform: 'scale(1.09)',
  transformOrigin: '50% 100%',
} as const

export function EditorialPortrait({
  src,
  alt,
  className = '',
  lensRadius = 165,
}: EditorialPortraitProps): ReactElement {
  const { isInk } = useTheme()
  const reduceMotion = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState<boolean>(false)
  const [active, setActive] = useState<boolean>(false)

  const pointerX = useMotionValue<number>(50)
  const pointerY = useMotionValue<number>(36)
  const radius = useMotionValue<number>(0)
  const targetRotateX = useMotionValue<number>(0)
  const targetRotateY = useMotionValue<number>(0)

  const smoothX = useSpring(pointerX, LENS_SPRING)
  const smoothY = useSpring(pointerY, LENS_SPRING)
  const smoothRadius = useSpring(radius, RADIUS_SPRING)
  const rotateX = useSpring(targetRotateX, TILT_SPRING)
  const rotateY = useSpring(targetRotateY, TILT_SPRING)

  const apertureMask = useMotionTemplate`radial-gradient(circle ${smoothRadius}px at ${smoothX}% ${smoothY}%, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.88) 38%, rgba(0, 0, 0, 0.35) 70%, rgba(0, 0, 0, 0) 100%)`
  const sheenBackground = useMotionTemplate`radial-gradient(circle ${smoothRadius}px at ${smoothX}% ${smoothY}%, ${
    isInk ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.24)'
  } 0%, rgba(255, 255, 255, 0.04) 48%, rgba(255, 255, 255, 0) 76%)`

  const monochromeFilter = isInk
    ? 'grayscale(100%) contrast(1.08) brightness(0.98) sepia(0.04)'
    : 'grayscale(100%) contrast(1.1) brightness(0.98) sepia(0.06)'

  const colorFilter = isInk
    ? 'contrast(1.04) saturate(1.08) brightness(1.01)'
    : 'contrast(1.03) saturate(1.08) brightness(1.0)'

  const updatePointer = useCallback(
    (clientX: number, clientY: number): void => {
      const node = containerRef.current
      if (!node) {
        return
      }
      const rect = node.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) {
        return
      }
      const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
      pointerX.set(nx * 100)
      pointerY.set(ny * 100)
      if (!reduceMotion) {
        targetRotateX.set((0.5 - ny) * (MAX_TILT_DEG * 2))
        targetRotateY.set((nx - 0.5) * (MAX_TILT_DEG * 2))
      }
    },
    [pointerX, pointerY, reduceMotion, targetRotateX, targetRotateY],
  )

  const activateLens = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): void => {
      updatePointer(event.clientX, event.clientY)
      radius.set(lensRadius)
      setActive(true)
    },
    [lensRadius, radius, updatePointer],
  )

  const deactivateLens = useCallback((): void => {
    radius.set(0)
    targetRotateX.set(0)
    targetRotateY.set(0)
    setActive(false)
  }, [radius, targetRotateX, targetRotateY])

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): void => {
      updatePointer(event.clientX, event.clientY)
      if (!active) {
        radius.set(lensRadius)
        setActive(true)
      }
    },
    [active, lensRadius, radius, updatePointer],
  )

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={
          'relative flex aspect-[768/1024] w-full items-center justify-center ' + className
        }
      >
        <span className="font-sculpt text-[clamp(4rem,10vw,7rem)] font-extrabold leading-none tracking-sculpt text-ink/25">
          ST
        </span>
      </div>
    )
  }

  if (reduceMotion) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={'group relative aspect-[768/1024] w-full overflow-hidden ' + className}
      >
        <img
          src={src}
          alt=""
          aria-hidden="true"
          onError={() => setFailed(true)}
          decoding="async"
          className="pointer-events-none h-full w-full select-none object-cover object-bottom transition-opacity duration-500 group-hover:opacity-0"
          style={{ ...PORTRAIT_FRAME_STYLE, filter: monochromeFilter }}
        />
        <img
          src={src}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-bottom opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ ...PORTRAIT_FRAME_STYLE, filter: colorFilter }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
          style={{ background: 'linear-gradient(to top, var(--bg-canvas) 0%, transparent 100%)' }}
        />
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={alt}
      data-cursor="view"
      data-cursor-label={active ? 'Color' : 'Reveal'}
      onPointerEnter={activateLens}
      onPointerDown={activateLens}
      onPointerMove={handlePointerMove}
      onPointerLeave={deactivateLens}
      onPointerUp={deactivateLens}
      onPointerCancel={deactivateLens}
      className={'relative aspect-[768/1024] w-full touch-pan-y select-none ' + className}
      style={{ perspective: '1100px' }}
    >
      <motion.div
        className="relative h-full w-full overflow-hidden will-change-transform"
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
      >
        <img
          src={src}
          alt=""
          aria-hidden="true"
          onError={() => setFailed(true)}
          decoding="async"
          draggable={false}
          className="pointer-events-none h-full w-full select-none object-cover object-bottom"
          style={{ ...PORTRAIT_FRAME_STYLE, filter: monochromeFilter }}
        />

        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
          style={{
            WebkitMaskImage: apertureMask,
            maskImage: apertureMask,
          }}
        >
          <img
            src={src}
            alt=""
            decoding="async"
            draggable={false}
            className="h-full w-full select-none object-cover object-bottom"
            style={{ ...PORTRAIT_FRAME_STYLE, filter: colorFilter }}
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-soft-light"
          style={{
            WebkitMaskImage: `url("${src}")`,
            maskImage: `url("${src}")`,
            WebkitMaskSize: '100% 100%',
            maskSize: '100% 100%',
            WebkitMaskPosition: 'bottom center',
            maskPosition: 'bottom center',
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            transform: 'scale(1.09)',
            transformOrigin: '50% 100%',
            background: sheenBackground,
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
          style={{ background: 'linear-gradient(to top, var(--bg-canvas) 0%, transparent 100%)' }}
        />
      </motion.div>
    </div>
  )
}
