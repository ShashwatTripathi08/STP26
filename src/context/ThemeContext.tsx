import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import type { ThemeMode } from '../types/portfolio'

export const THEME_STORAGE_KEY = 'st-portfolio-theme'

const THEME_COLORS: Record<ThemeMode, string> = {
  paper: '#E4E4E2',
  ink: '#161616',
}

const THEME_ANIMATION_MS = 520

export interface ThemePalette {
  ink: string
  paper: string
  paperDeep: string
  muted: string
}

const PALETTES: Record<ThemeMode, ThemePalette> = {
  paper: { ink: '#1E1E1E', paper: '#E4E4E2', paperDeep: '#D6D6D5', muted: '#5E5E5B' },
  ink: { ink: '#E8E8E6', paper: '#161616', paperDeep: '#1E1E1E', muted: '#9A9A97' },
}

interface ThemeContextValue {
  theme: ThemeMode
  isInk: boolean
  palette: ThemePalette
  setTheme: (mode: ThemeMode) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function readDocumentTheme(): ThemeMode {
  if (typeof document === 'undefined') {
    return 'paper'
  }
  return document.documentElement.getAttribute('data-theme') === 'ink' ? 'ink' : 'paper'
}

function paintTheme(mode: ThemeMode): void {
  document.documentElement.setAttribute('data-theme', mode)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', THEME_COLORS[mode])
  }
}

interface ThemeProviderProps {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps): ReactElement {
  const [theme, setThemeState] = useState<ThemeMode>(readDocumentTheme)
  const timerRef = useRef<number>(0)

  const setTheme = useCallback((mode: ThemeMode): void => {
    const root = document.documentElement
    if (root.getAttribute('data-theme') === mode) {
      return
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduceMotion) {
      root.classList.add('theme-animating')
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        root.classList.remove('theme-animating')
      }, THEME_ANIMATION_MS)
    }
    paintTheme(mode)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode)
    } catch {
      return
    }
    setThemeState(mode)
  }, [])

  const toggleTheme = useCallback((): void => {
    setTheme(readDocumentTheme() === 'ink' ? 'paper' : 'ink')
  }, [setTheme])

  useEffect(() => {
    paintTheme(readDocumentTheme())

    const handleStorage = (event: StorageEvent): void => {
      if (event.key !== THEME_STORAGE_KEY) {
        return
      }
      if (event.newValue === 'ink' || event.newValue === 'paper') {
        paintTheme(event.newValue)
        setThemeState(event.newValue)
      }
    }
    window.addEventListener('storage', handleStorage)

    return () => {
      window.removeEventListener('storage', handleStorage)
      window.clearTimeout(timerRef.current)
    }
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, isInk: theme === 'ink', palette: PALETTES[theme], setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider')
  }
  return context
}