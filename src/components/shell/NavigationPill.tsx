import type { ReactElement } from 'react'
import { motion } from 'framer-motion'
import { FolderKanban, Home, Mail, Moon, NotebookPen, Search, Sun, User } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useBackgroundReact } from '../../context/BackgroundReactContext'
import { useTheme } from '../../context/ThemeContext'
import { useTransition } from '../../context/TransitionContext'
import { MOTION } from '../../types/portfolio'
import type { RoutePath } from '../../types/portfolio'

interface NavItem {
  to: RoutePath
  label: string
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/about', label: 'About', icon: User },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/notes', label: 'Notes', icon: NotebookPen },
  { to: '/connect', label: 'Connect', icon: Mail },
]

interface NavigationPillProps {
  onOpenPalette: () => void
}

function isRouteActive(pathname: string, target: RoutePath): boolean {
  if (target === '/') {
    return pathname === '/'
  }
  return pathname === target || pathname.startsWith(target + '/')
}

export function NavigationPill({ onOpenPalette }: NavigationPillProps): ReactElement {
  const { pathname } = useLocation()
  const { navigateWithCurtain } = useTransition()
  const { isInk, toggleTheme } = useTheme()
  const { hoverProps } = useBackgroundReact()

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[70] flex justify-center px-3"
      style={{ bottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}
    >
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto flex max-w-full items-center gap-0.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-pill-glass)] p-1.5 shadow-[0_10px_36px_rgba(0,0,0,0.12)] backdrop-blur-xl sm:gap-1"
      >
        <div className="flex items-center gap-0.5 sm:gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.to)
            const Icon = item.icon
            return (
              <button
                key={item.to}
                type="button"
                onClick={() => navigateWithCurtain(item.to)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                title={item.label}
                data-cursor="link"
                className={
                  'relative flex h-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium transition-colors duration-200 sm:px-3 ' +
                  (active
                    ? 'text-[var(--ink-inverted)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]')
                }
                {...hoverProps('nav-' + item.to, 0.42)}
              >
                {active ? (
                  <motion.span
                    layoutId="nav-pill-active"
                    transition={{ type: 'spring', ...MOTION.NAV_PILL_SPRING }}
                    className="absolute inset-0 rounded-full bg-[var(--ink-primary)]"
                    aria-hidden="true"
                  />
                ) : null}
                <Icon size={15} strokeWidth={1.85} className="relative z-10 shrink-0" aria-hidden="true" />
                <span className="relative z-10 hidden font-sans text-[12px] font-medium tracking-[-0.01em] sm:inline">
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>

        <span className="mx-1 h-5 w-px shrink-0 bg-[var(--border-hairline)]" aria-hidden="true" />

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isInk ? 'Switch to Paper theme' : 'Switch to Ink theme'}
          title={isInk ? 'Paper theme' : 'Ink theme'}
          data-cursor="link"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--build-meta-soft)]"
          {...hoverProps('nav-theme-flip', 0.55)}
        >
          <motion.span
            key={isInk ? 'ink' : 'paper'}
            initial={{ rotate: -65, scale: 0.72, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="flex items-center justify-center"
          >
            {isInk ? (
              <Sun size={15} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <Moon size={15} strokeWidth={1.9} aria-hidden="true" />
            )}
          </motion.span>
        </button>

        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Open command palette"
          title="Search and commands (Ctrl+K)"
          data-cursor="link"
          className="flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-2.5 font-mono text-[10px] tracking-[0.08em] text-[var(--ink-secondary)] transition-colors duration-200 hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] md:px-3"
          {...hoverProps('nav-palette', 0.48)}
        >
          <Search size={14} strokeWidth={1.9} aria-hidden="true" />
          <span className="hidden md:inline">⌘K</span>
        </button>
      </nav>
    </div>
  )
}
