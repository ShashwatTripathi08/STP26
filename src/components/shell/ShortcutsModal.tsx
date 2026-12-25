import { useEffect, useRef, useState } from 'react'
import type { ReactElement } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useSmoothScroll } from '../../context/SmoothScrollContext'
import { useTheme } from '../../context/ThemeContext'
import { useToast } from '../../context/ToastContext'
import { useTransition } from '../../context/TransitionContext'
import { MOTION } from '../../types/portfolio'
import type { RoutePath } from '../../types/portfolio'

interface ShortcutEntry {
  keys: string[]
  description: string
}

const SHORTCUT_ENTRIES: ShortcutEntry[] = [
  { keys: ['⌘K', 'Ctrl+K'], description: 'Command palette' },
  { keys: ['T'], description: 'Flip Paper / Ink' },
  { keys: ['1–5'], description: 'Jump to Home, About, Projects, Notes, Connect' },
  { keys: ['Esc'], description: 'Close dialog' },
]

const DIGIT_ROUTES: Record<string, RoutePath> = {
  '1': '/',
  '2': '/about',
  '3': '/projects',
  '4': '/notes',
  '5': '/connect',
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false
  }
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true
  }
  return target.isContentEditable || target.getAttribute('contenteditable') === 'true'
}

export function ShortcutsModal(): ReactElement {
  const [open, setOpen] = useState<boolean>(false)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const { toggleTheme } = useTheme()
  const { showToast } = useToast()
  const { navigateWithCurtain } = useTransition()
  const { setLocked } = useSmoothScroll()

  useEffect(() => {
    const handleOpenEvent = (): void => {
      setOpen(true)
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && open) {
        event.preventDefault()
        setOpen(false)
        return
      }

      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      if (isEditableTarget(event.target)) {
        return
      }

      if (event.key === '?') {
        event.preventDefault()
        setOpen((current) => !current)
        return
      }

      if (event.key === 't' || event.key === 'T') {
        event.preventDefault()
        const currentlyInk = document.documentElement.getAttribute('data-theme') === 'ink'
        toggleTheme()
        showToast(currentlyInk ? 'Switched to Paper mode' : 'Switched to Ink mode')
        return
      }

      const route = DIGIT_ROUTES[event.key]
      if (route) {
        event.preventDefault()
        setOpen(false)
        navigateWithCurtain(route)
      }
    }

    window.addEventListener('st-open-shortcuts', handleOpenEvent)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('st-open-shortcuts', handleOpenEvent)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [navigateWithCurtain, open, showToast, toggleTheme])

  useEffect(() => {
    if (!open) {
      return undefined
    }

    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setLocked(true)

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus()
    }, 10)

    return () => {
      window.clearTimeout(focusTimer)
      setLocked(false)
      if (returnFocusRef.current?.isConnected) {
        returnFocusRef.current.focus()
      }
    }
  }, [open, setLocked])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcuts-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: MOTION.PAGE_REVEAL_EASE }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[76] flex items-center justify-center bg-black/35 px-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: MOTION.PAGE_REVEAL_EASE }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-[0_24px_80px_rgba(0,0,0,0.28)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
              <div>
                <h2
                  id="shortcuts-modal-title"
                  className="font-sans text-[15px] font-semibold tracking-[-0.01em] text-[var(--ink-primary)]"
                >
                  Keyboard shortcuts
                </h2>
                <p className="mt-0.5 font-sans text-[12px] text-[var(--ink-muted)]">
                  Press ? anytime to toggle this panel.
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close keyboard shortcuts"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
              >
                <X size={14} strokeWidth={1.9} aria-hidden="true" />
              </button>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)] px-5 py-2">
              {SHORTCUT_ENTRIES.map((entry) => (
                <li key={entry.description} className="flex items-center justify-between gap-4 py-3.5">
                  <span className="font-sans text-[13px] text-[var(--ink-secondary)]">
                    {entry.description}
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    {entry.keys.map((keyLabel, index) => (
                      <span key={keyLabel} className="flex items-center gap-1.5">
                        {index > 0 ? (
                          <span className="font-sans text-[11px] text-[var(--ink-muted)]">/</span>
                        ) : null}
                        <kbd className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] tracking-[0.04em] text-[var(--ink-primary)]">
                          {keyLabel}
                        </kbd>
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-end border-t border-[var(--border-hairline)] px-5 py-3">
              <span className="font-mono text-[10px] tracking-[0.1em] text-[var(--ink-muted)]">
                ESC TO CLOSE
              </span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
