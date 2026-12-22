import type { MouseEvent, ReactElement, ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useBackgroundReact } from '../context/BackgroundReactContext'
import { useTransition } from '../context/TransitionContext'

export const BUTTON_PRIMARY =
  'inline-flex h-12 items-center gap-2 rounded-full bg-inverted px-6 font-sans text-[14px] font-medium tracking-[-0.01em] text-ink-inverted transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0'

export const BUTTON_OUTLINE =
  'inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 font-sans text-[14px] font-medium tracking-[-0.01em] text-ink transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface active:translate-y-0'

interface TransitionLinkProps {
  to: string
  children: ReactNode
  className?: string
  holdKey?: string
  strength?: number
  ariaLabel?: string
  cursor?: 'link' | 'view' | 'drag'
}

export function TransitionLink({
  to,
  children,
  className = '',
  holdKey,
  strength = 0.45,
  ariaLabel,
  cursor,
}: TransitionLinkProps): ReactElement {
  const { navigateWithCurtain } = useTransition()
  const { hoverProps } = useBackgroundReact()

  const handleClick = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return
    }
    event.preventDefault()
    navigateWithCurtain(to)
  }

  return (
    <Link
      to={to}
      className={className}
      aria-label={ariaLabel}
      data-cursor={cursor}
      onClick={handleClick}
      {...hoverProps(holdKey ?? 'link-' + to, strength)}
    >
      {children}
    </Link>
  )
}

interface ExternalLinkProps {
  href: string
  children: ReactNode
  className?: string
  arrow?: boolean
}

export function ExternalLink({ href, children, className = '', arrow = true }: ExternalLinkProps): ReactElement {
  const { hoverProps } = useBackgroundReact()

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      {...hoverProps('external-' + href, 0.45)}
    >
      {children}
      {arrow ? <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" /> : null}
    </a>
  )
}