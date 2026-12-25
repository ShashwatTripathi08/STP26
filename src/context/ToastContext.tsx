import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MOTION } from '../types/portfolio'

interface ToastState {
  id: number
  message: string
}

interface ToastContextValue {
  showToast: (message: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const TOAST_DURATION_MS = 2200

interface ToastProviderProps {
  children: ReactNode
}

export function ToastProvider({ children }: ToastProviderProps): ReactElement {
  const [toast, setToast] = useState<ToastState | null>(null)
  const timerRef = useRef<number>(0)
  const nextIdRef = useRef<number>(1)

  const showToast = useCallback((message: string): void => {
    const id = nextIdRef.current
    nextIdRef.current += 1
    setToast({ id, message })
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, TOAST_DURATION_MS)
  }, [])

  useEffect(() => {
    return () => {
      window.clearTimeout(timerRef.current)
    }
  }, [])

  const value = useMemo<ToastContextValue>(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-[4.8rem] z-[95] flex justify-center px-4"
      >
        <AnimatePresence mode="wait">
          {toast ? (
            <motion.div
              key={toast.id}
              role="status"
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.22, ease: MOTION.PAGE_REVEAL_EASE }}
              className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-pill-glass)] px-4 py-2 font-sans text-[12px] font-medium tracking-[-0.01em] text-[var(--ink-primary)] shadow-[0_8px_28px_rgba(0,0,0,0.14)] backdrop-blur-xl"
            >
              {toast.message}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used inside ToastProvider')
  }
  return context
}
