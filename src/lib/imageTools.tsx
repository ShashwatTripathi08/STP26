import { useEffect, useRef, useState } from 'react'
import type { ReactElement } from 'react'

export type ImageStatus = 'loading' | 'ready' | 'error'

export interface PlateSpec {
  index: string
  title: string
  caption: string
  accent: string
  tone: 'paper' | 'ink' | 'accent'
}

export interface PlateRequest {
  src: string | null
  spec: PlateSpec
}

export function resolveCssColor(value: string): string {
  const match = /^var\((--[a-z0-9-]+)\)$/i.exec(value.trim())
  if (!match) {
    return value
  }
  const resolved = getComputedStyle(document.documentElement).getPropertyValue(match[1]).trim()
  return resolved.length > 0 ? resolved : '#1e1e1e'
}

export function isLightColor(color: string): boolean {
  const hex = color.trim().replace('#', '')
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex
  if (full.length < 6) {
    return true
  }
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.58
}

function probeImage(src: string): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    const image = new Image()
    image.onload = () => resolve(true)
    image.onerror = () => resolve(false)
    image.src = src
  })
}

export function renderPlate(spec: PlateSpec, width: number = 1400, height: number = 900): string {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return ''
  }
  const accent = resolveCssColor(spec.accent)
  const background = spec.tone === 'ink' ? '#161616' : spec.tone === 'accent' ? accent : '#E4E4E2'
  const foreground = isLightColor(background) ? '#1E1E1E' : '#E8E8E6'

  ctx.fillStyle = background
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = foreground
  ctx.globalAlpha = 0.13
  for (let column = 1; column < 12; column += 1) {
    ctx.fillRect(Math.round((width / 12) * column), 0, 1, height)
  }

  ctx.globalAlpha = 0.5
  const step = 22
  const reach = Math.hypot(width * 0.55, height * 0.75)
  for (let gy = height; gy > 0; gy -= step) {
    for (let gx = width; gx > 0; gx -= step) {
      const distance = Math.hypot(width - gx, height - gy)
      const radius = Math.max(0, 1 - distance / reach) * 8.5
      if (radius > 0.6) {
        ctx.beginPath()
        ctx.arc(gx, gy, radius, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  ctx.globalAlpha = 1
  ctx.textBaseline = 'alphabetic'
  ctx.font = '800 ' + Math.round(height * 0.44) + 'px Syne, "Space Grotesk", sans-serif'
  ctx.fillText(spec.index, 64, Math.round(height * 0.5))
  ctx.font = '600 ' + Math.round(height * 0.068) + 'px "Space Grotesk", sans-serif'
  ctx.fillText(spec.title, 64, height - 150)
  ctx.globalAlpha = 0.72
  ctx.font = '400 28px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(spec.caption, 64, height - 96)
  ctx.globalAlpha = 1

  return canvas.toDataURL('image/jpeg', 0.9)
}

export async function resolveImageSource(src: string | null, spec: PlateSpec): Promise<string> {
  if (src && (await probeImage(src))) {
    return src
  }
  if (document.fonts) {
    await Promise.all([
      document.fonts.load('800 80px Syne'),
      document.fonts.load('600 40px "Space Grotesk"'),
      document.fonts.load('400 24px "Plus Jakarta Sans"'),
    ]).then(
      () => undefined,
      () => undefined,
    )
  }
  return renderPlate(spec)
}

export function useImageStatus(src: string | null): ImageStatus {
  const [status, setStatus] = useState<ImageStatus>(src ? 'loading' : 'error')

  useEffect(() => {
    if (!src) {
      setStatus('error')
      return undefined
    }
    let cancelled = false
    setStatus('loading')
    const image = new Image()
    image.onload = () => {
      if (!cancelled) {
        setStatus('ready')
      }
    }
    image.onerror = () => {
      if (!cancelled) {
        setStatus('error')
      }
    }
    image.src = src
    return () => {
      cancelled = true
      image.onload = null
      image.onerror = null
    }
  }, [src])

  return status
}

export interface FlattenedImage {
  url: string | null
  status: ImageStatus
}

export function useFlattenedImage(src: string, background: string, maxWidth: number = 1400): FlattenedImage {
  const [state, setState] = useState<FlattenedImage>({ url: null, status: 'loading' })

  useEffect(() => {
    let cancelled = false
    setState({ url: null, status: 'loading' })
    const image = new Image()
    image.onload = () => {
      if (cancelled) {
        return
      }
      const scale = Math.min(1, maxWidth / image.naturalWidth)
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        setState({ url: null, status: 'error' })
        return
      }
      ctx.fillStyle = background
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
      setState({ url: canvas.toDataURL('image/jpeg', 0.92), status: 'ready' })
    }
    image.onerror = () => {
      if (!cancelled) {
        setState({ url: null, status: 'error' })
      }
    }
    image.src = src
    return () => {
      cancelled = true
      image.onload = null
      image.onerror = null
    }
  }, [src, background, maxWidth])

  return state
}

export function useResolvedSources(requests: PlateRequest[]): string[] | null {
  const [sources, setSources] = useState<string[] | null>(null)
  const requestsRef = useRef<PlateRequest[]>(requests)
  requestsRef.current = requests
  const key = requests.map((request) => (request.src ?? '-') + ':' + request.spec.title).join('|')

  useEffect(() => {
    let cancelled = false
    setSources(null)
    void Promise.all(requestsRef.current.map((request) => resolveImageSource(request.src, request.spec))).then(
      (next) => {
        if (!cancelled) {
          setSources(next)
        }
      },
    )
    return () => {
      cancelled = true
    }
  }, [key])

  return sources
}

interface PortraitFallbackProps {
  src: string
  alt: string
  status: ImageStatus
}

export function PortraitFallback({ src, alt, status }: PortraitFallbackProps): ReactElement {
  if (status === 'ready') {
    return <img src={src} alt={alt} draggable={false} className="h-full w-full object-cover grayscale" />
  }
  return (
    <div role="img" aria-label={alt} className="flex h-full w-full items-center justify-center bg-canvas-deep">
      <span className="font-sculpt text-[clamp(4rem,16vw,12rem)] font-extrabold tracking-sculpt text-ink-muted">ST</span>
    </div>
  )
}