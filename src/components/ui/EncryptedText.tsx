import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useNearViewport } from '../../hooks/useNearViewport'

const DEFAULT_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*+<>?'

function makeScramble(text: string, charset: string): string[] {
  return Array.from(text).map((char) =>
    char === ' ' ? ' ' : charset.charAt(Math.floor(Math.random() * charset.length)),
  )
}

export interface EncryptedTextProps {
  text: string
  className?: string
  encryptedClassName?: string
  revealedClassName?: string
  revealDelayMs?: number
  flipDelayMs?: number
  startDelayMs?: number
  charset?: string
  trigger?: 'view' | 'hover' | 'mount'
}

export function EncryptedText({
  text,
  className = '',
  encryptedClassName = 'opacity-40',
  revealedClassName = '',
  revealDelayMs = 55,
  flipDelayMs = 45,
  startDelayMs = 0,
  charset = DEFAULT_CHARSET,
  trigger = 'view',
}: EncryptedTextProps): ReactElement {
  const reduceMotion = useReducedMotion()
  const { ref, near } = useNearViewport<HTMLSpanElement>('0px', true)
  const [runId, setRunId] = useState<number>(0)
  const [revealed, setRevealed] = useState<number>(0)
  const [scrambled, setScrambled] = useState<string[]>(() => makeScramble(text, charset))
  const characters = Array.from(text)
  const active = trigger === 'mount' || near

  useEffect(() => {
    if (reduceMotion || !active) {
      return undefined
    }
    let elapsed = -startDelayMs
    setRevealed(0)
    const timer = window.setInterval(() => {
      elapsed += flipDelayMs
      const count = Math.min(characters.length, Math.max(0, Math.floor(elapsed / revealDelayMs)))
      setRevealed(count)
      setScrambled(makeScramble(text, charset))
      if (count >= characters.length) {
        window.clearInterval(timer)
      }
    }, flipDelayMs)
    return () => {
      window.clearInterval(timer)
    }
  }, [active, characters.length, charset, flipDelayMs, reduceMotion, revealDelayMs, runId, startDelayMs, text])

  const shown = reduceMotion ? characters.length : revealed

  return (
    <span
      ref={ref}
      className={'relative inline-block ' + className}
      onPointerEnter={() => {
        if (trigger === 'hover') {
          setRunId((current) => current + 1)
        }
      }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="invisible whitespace-pre-wrap md:whitespace-nowrap">
        {text}
      </span>
      <span aria-hidden="true" className="absolute left-0 top-0 w-full whitespace-pre-wrap md:whitespace-nowrap">
        {characters.map((char, index) => (
          <span key={index} className={index < shown ? revealedClassName : char === ' ' ? '' : encryptedClassName}>
            {index < shown || char === ' ' ? char : scrambled[index]}
          </span>
        ))}
      </span>
    </span>
  )
}