import { Component, Suspense, lazy, useEffect, useState } from 'react'
import type { ErrorInfo, ReactElement, ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Home } from './components/Home'
import { ProjectDetail } from './components/ProjectDetail'
import { Projects } from './components/Projects'
import { BUTTON_OUTLINE, BUTTON_PRIMARY, TransitionLink } from './components/TransitionLink'
import { FooterSandbox } from './components/footer/FooterSandbox'
import { CommandPalette } from './components/shell/CommandPalette'
import { CustomCursor } from './components/shell/CustomCursor'
import { Loader, hasSeenLoader } from './components/shell/Loader'
import { NavigationPill } from './components/shell/NavigationPill'
import { RegistrationGrid } from './components/shell/RegistrationGrid'
import { ScrollProgressRail } from './components/shell/ScrollProgressRail'
import { ShortcutsModal } from './components/shell/ShortcutsModal'
import { BackgroundReactProvider } from './context/BackgroundReactContext'
import { SmoothScrollProvider } from './context/SmoothScrollContext'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import { TransitionProvider } from './context/TransitionContext'
import { About } from './pages/About'
import { Connect } from './pages/Connect'

const Notes = lazy(() => import('./pages/Notes'))

function NotesFallback(): ReactElement {
  return (
    <main className="relative z-10 mx-auto flex min-h-[70vh] w-full max-w-stage items-center justify-center px-[var(--page-gutter)] pt-28">
      <p className="font-mono text-[11px] tracking-index text-ink-muted">LOADING NOTES</p>
    </main>
  )
}

interface RouteErrorBoundaryProps {
  resetKey: string
  children: ReactNode
}

interface RouteErrorBoundaryState {
  hasError: boolean
}

class RouteErrorBoundary extends Component<RouteErrorBoundaryProps, RouteErrorBoundaryState> {
  public state: RouteErrorBoundaryState = { hasError: false }

  public static getDerivedStateFromError(): RouteErrorBoundaryState {
    return { hasError: true }
  }

  public componentDidCatch(_error: Error, _info: ErrorInfo): void {
    return
  }

  public componentDidUpdate(prevProps: RouteErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false })
    }
  }

  private readonly handleRetry = (): void => {
    this.setState({ hasError: false })
  }

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <main className="relative z-10 mx-auto flex min-h-[72vh] w-full max-w-stage flex-col justify-center px-[var(--page-gutter)] pb-24 pt-12">
        <p className="font-mono text-[11px] tracking-index text-ink-muted">ROUTE ERROR · RECOVERY</p>
        <h1 className="mt-4 font-sculpt text-[clamp(2.4rem,8vw,6rem)] font-extrabold leading-[0.9] tracking-sculpt text-ink">
          Page failed to load
        </h1>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-secondary">
          A route module hit an unexpected error while loading. You can try loading it again or head
          back to the home page.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={this.handleRetry}
            data-cursor="link"
            className={BUTTON_PRIMARY}
          >
            Retry
          </button>
          <TransitionLink to="/" className={BUTTON_OUTLINE} holdKey="error-home">
            Back home
          </TransitionLink>
        </div>
      </main>
    )
  }
}

function AppRoutes(): ReactElement {
  const { pathname } = useLocation()

  return (
    <RouteErrorBoundary resetKey={pathname}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
        <Route
          path="/notes"
          element={
            <Suspense fallback={<NotesFallback />}>
              <Notes />
            </Suspense>
          }
        />
        <Route path="/lab" element={<Navigate to="/notes" replace />} />
        <Route path="/connect" element={<Connect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </RouteErrorBoundary>
  )
}

export default function App(): ReactElement {
  const [showLoader, setShowLoader] = useState<boolean>(() => !hasSeenLoader())
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.repeat) {
        return
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((current) => !current)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <ThemeProvider>
      <ToastProvider>
        <SmoothScrollProvider>
          <BackgroundReactProvider>
            <BrowserRouter>
              <TransitionProvider>
                <div className="paper-grain" aria-hidden="true" />
                <RegistrationGrid />
                <CustomCursor />
                <ScrollProgressRail />

                <div className="relative z-10 flex min-h-screen flex-col">
                  <div className="flex-1">
                    <AppRoutes />
                  </div>
                  <FooterSandbox />
                </div>

                <NavigationPill onOpenPalette={() => setPaletteOpen(true)} />
                <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
                <ShortcutsModal />

                {showLoader ? <Loader onComplete={() => setShowLoader(false)} /> : null}
              </TransitionProvider>
            </BrowserRouter>
          </BackgroundReactProvider>
        </SmoothScrollProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}