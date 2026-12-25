import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Check,
  Copy,
  FolderKanban,
  Github,
  Home,
  Instagram,
  Keyboard,
  Layers,
  Linkedin,
  Mail,
  Moon,
  NotebookPen,
  Search,
  Sun,
  User,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useSmoothScroll } from '../../context/SmoothScrollContext'
import { useTheme } from '../../context/ThemeContext'
import { useToast } from '../../context/ToastContext'
import { useTransition } from '../../context/TransitionContext'
import { CONTACT_INFO, PROJECTS } from '../../data/portfolioData'
import { MOTION } from '../../types/portfolio'

type CommandGroup = 'Navigate' | 'Projects' | 'Actions' | 'Links'

interface CommandItem {
  id: string
  group: CommandGroup
  label: string
  hint: string
  keywords: string
  icon: LucideIcon
  accent?: string
  external?: boolean
  onSelect: () => void
}

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

const GROUP_ORDER: CommandGroup[] = ['Navigate', 'Projects', 'Actions', 'Links']

function openExternal(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer')
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    return fallbackCopy(text)
  }
  return fallbackCopy(text)
}

function fallbackCopy(text: string): boolean {
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export function CommandPalette({ open, onClose }: CommandPaletteProps): ReactElement | null {
  const [query, setQuery] = useState<string>('')
  const [activeIndex, setActiveIndex] = useState<number>(0)
  const [copied, setCopied] = useState<boolean>(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const copyTimerRef = useRef<number>(0)

  const { navigateWithCurtain } = useTransition()
  const { isInk, toggleTheme } = useTheme()
  const { showToast } = useToast()
  const { setLocked } = useSmoothScroll()

  const handleCopyEmail = useCallback((): void => {
    void copyText(CONTACT_INFO.email).then((ok) => {
      if (!ok) {
        return
      }
      setCopied(true)
      showToast('Email copied')
      window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
        onClose()
      }, 900)
    })
  }, [onClose, showToast])

  const allItems = useMemo<CommandItem[]>(() => {
    const routes: CommandItem[] = [
      {
        id: 'route-home',
        group: 'Navigate',
        label: 'Home',
        hint: '00 · Landing',
        keywords: 'home index landing start',
        icon: Home,
        onSelect: () => {
          onClose()
          navigateWithCurtain('/')
        },
      },
      {
        id: 'route-about',
        group: 'Navigate',
        label: 'About',
        hint: '01 · Profile',
        keywords: 'about bio profile learning studio lanyard',
        icon: User,
        onSelect: () => {
          onClose()
          navigateWithCurtain('/about')
        },
      },
      {
        id: 'route-projects',
        group: 'Navigate',
        label: 'Projects',
        hint: '02 · Archive',
        keywords: 'projects work builds archive index',
        icon: FolderKanban,
        onSelect: () => {
          onClose()
          navigateWithCurtain('/projects')
        },
      },
      {
        id: 'route-notes',
        group: 'Navigate',
        label: 'Notes',
        hint: '03 · Log & learnings',
        keywords: 'notes log learning bugs ai tools journal',
        icon: NotebookPen,
        onSelect: () => {
          onClose()
          navigateWithCurtain('/notes')
        },
      },
      {
        id: 'route-connect',
        group: 'Navigate',
        label: 'Connect',
        hint: '04 · Say hello',
        keywords: 'connect contact email message letter',
        icon: Mail,
        onSelect: () => {
          onClose()
          navigateWithCurtain('/connect')
        },
      },
    ]

    const projectItems: CommandItem[] = PROJECTS.map((project) => ({
      id: 'project-' + project.slug,
      group: 'Projects',
      label: project.shortTitle,
      hint: project.category,
      keywords: (
        project.shortTitle +
        ' ' +
        project.category +
        ' ' +
        project.primaryLanguage +
        ' ' +
        project.year
      ).toLowerCase(),
      icon: Layers,
      accent: project.accent,
      onSelect: () => {
        onClose()
        navigateWithCurtain('/projects/' + project.slug)
      },
    }))

    const actions: CommandItem[] = [
      {
        id: 'action-theme',
        group: 'Actions',
        label: isInk ? 'Switch to Paper theme' : 'Switch to Ink theme',
        hint: isInk ? 'Light' : 'Dark',
        keywords: 'theme mode paper ink light dark flip toggle',
        icon: isInk ? Sun : Moon,
        onSelect: () => {
          const currentlyInk = document.documentElement.getAttribute('data-theme') === 'ink'
          toggleTheme()
          showToast(currentlyInk ? 'Switched to Paper mode' : 'Switched to Ink mode')
          onClose()
        },
      },
      {
        id: 'action-copy-email',
        group: 'Actions',
        label: copied ? 'Email copied' : 'Copy email address',
        hint: CONTACT_INFO.email,
        keywords: 'copy email mail address clipboard contact',
        icon: copied ? Check : Copy,
        onSelect: handleCopyEmail,
      },
      {
        id: 'action-shortcuts',
        group: 'Actions',
        label: 'Keyboard shortcuts',
        hint: '?',
        keywords: 'keyboard shortcuts keys help hotkeys modal',
        icon: Keyboard,
        onSelect: () => {
          onClose()
          window.dispatchEvent(new Event('st-open-shortcuts'))
        },
      },
    ]

    const links: CommandItem[] = [
      {
        id: 'link-github',
        group: 'Links',
        label: 'GitHub',
        hint: CONTACT_INFO.githubHandle,
        keywords: 'github code repos profile external',
        icon: Github,
        external: true,
        onSelect: () => {
          openExternal(CONTACT_INFO.github)
          onClose()
        },
      },
      {
        id: 'link-linkedin',
        group: 'Links',
        label: 'LinkedIn',
        hint: CONTACT_INFO.linkedinHandle,
        keywords: 'linkedin network profile external',
        icon: Linkedin,
        external: true,
        onSelect: () => {
          openExternal(CONTACT_INFO.linkedin)
          onClose()
        },
      },
      {
        id: 'link-instagram',
        group: 'Links',
        label: 'Instagram',
        hint: CONTACT_INFO.instagramHandle,
        keywords: 'instagram social photos external',
        icon: Instagram,
        external: true,
        onSelect: () => {
          openExternal(CONTACT_INFO.instagram)
          onClose()
        },
      },
    ]

    return [...routes, ...projectItems, ...actions, ...links]
  }, [copied, handleCopyEmail, isInk, navigateWithCurtain, onClose, showToast, toggleTheme])

  const filteredItems = useMemo<CommandItem[]>(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) {
      return allItems
    }
    return allItems.filter((item) => {
      const hay = (item.label + ' ' + item.hint + ' ' + item.keywords + ' ' + item.group).toLowerCase()
      return hay.includes(trimmed)
    })
  }, [allItems, query])

  const groupedItems = useMemo(() => {
    const map = new Map<CommandGroup, { item: CommandItem; flatIndex: number }[]>()
    filteredItems.forEach((item, flatIndex) => {
      const existing = map.get(item.group) ?? []
      existing.push({ item, flatIndex })
      map.set(item.group, existing)
    })
    return GROUP_ORDER.filter((group) => map.has(group)).map((group) => ({
      group,
      entries: map.get(group) ?? [],
    }))
  }, [filteredItems])

  useEffect(() => {
    setActiveIndex(0)
  }, [query, open])

  useEffect(() => {
    if (!open) {
      return undefined
    }

    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setQuery('')
    setCopied(false)
    setLocked(true)

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 10)

    const handleGlobalKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleGlobalKey)

    return () => {
      window.clearTimeout(focusTimer)
      window.clearTimeout(copyTimerRef.current)
      window.removeEventListener('keydown', handleGlobalKey)
      setLocked(false)
      if (returnFocusRef.current?.isConnected) {
        returnFocusRef.current.focus()
      }
    }
  }, [open, onClose, setLocked])

  useEffect(() => {
    if (!open || !listRef.current) {
      return
    }
    const activeNode = listRef.current.querySelector<HTMLElement>(
      '[data-palette-index="' + activeIndex + '"]',
    )
    activeNode?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open])

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    const total = filteredItems.length
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (total > 0) {
        setActiveIndex((prev) => (prev + 1) % total)
      }
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (total > 0) {
        setActiveIndex((prev) => (prev - 1 + total) % total)
      }
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const target = filteredItems[activeIndex]
      if (target) {
        target.onSelect()
      }
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: MOTION.PAGE_REVEAL_EASE }}
          onClick={onClose}
          onKeyDown={handleKeyDown}
          className="fixed inset-0 z-[75] flex items-start justify-center bg-black/35 px-4 pt-[min(16vh,8rem)] backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: MOTION.PAGE_REVEAL_EASE }}
            onClick={(event) => event.stopPropagation()}
            className="flex w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-[0_24px_80px_rgba(0,0,0,0.28)]"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5">
              <Search size={16} strokeWidth={1.9} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Jump to a page, project, or action..."
                aria-label="Search commands"
                autoComplete="off"
                spellCheck={false}
                className="w-full bg-transparent font-display text-[15px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="shrink-0 rounded-md border border-[var(--border-hairline)] px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
              >
                ESC
              </button>
            </div>

            <div
              ref={listRef}
              data-lenis-prevent
              role="listbox"
              aria-label="Available commands"
              className="max-h-[min(58vh,26rem)] overflow-y-auto overscroll-contain p-2"
            >
              {groupedItems.length === 0 ? (
                <div className="px-4 py-10 text-center font-mono text-xs tracking-[0.1em] text-[var(--ink-muted)]">
                  No matches for &ldquo;{query.trim()}&rdquo;
                </div>
              ) : (
                groupedItems.map(({ group, entries }) => (
                  <div key={group} className="mb-2 last:mb-0">
                    <p className="px-3 pb-1.5 pt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                      {group}
                    </p>
                    {entries.map(({ item, flatIndex }) => {
                      const isActive = flatIndex === activeIndex
                      const Icon = item.icon
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          data-palette-index={flatIndex}
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={item.onSelect}
                          className={
                            'flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ' +
                            (isActive
                              ? 'bg-[var(--ink-primary)] text-[var(--ink-inverted)]'
                              : 'text-[var(--ink-primary)] hover:bg-[var(--build-meta-soft)]')
                          }
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            {item.accent ? (
                              <span
                                aria-hidden="true"
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: item.accent }}
                              />
                            ) : (
                              <Icon
                                size={15}
                                strokeWidth={1.8}
                                className={
                                  'shrink-0 ' + (isActive ? 'text-[var(--ink-inverted)]' : 'text-[var(--ink-muted)]')
                                }
                                aria-hidden="true"
                              />
                            )}
                            <span className="truncate font-display text-[14px] font-medium">
                              {item.label}
                            </span>
                          </span>
                          <span
                            className={
                              'flex shrink-0 items-center gap-1.5 truncate font-mono text-[11px] ' +
                              (isActive ? 'text-[var(--ink-inverted)] opacity-80' : 'text-[var(--ink-muted)]')
                            }
                          >
                            <span className="hidden xs:inline">{item.hint}</span>
                            {item.external ? <ArrowUpRight size={13} strokeWidth={1.8} aria-hidden="true" /> : null}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-hairline)] px-4 py-2.5 font-mono text-[10px] tracking-[0.1em] text-[var(--ink-muted)]">
              <span>↑↓ Navigate · ↵ Select</span>
              <span className="tabular">{filteredItems.length} items</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
