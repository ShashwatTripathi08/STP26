import { useState } from 'react'
import type { ReactElement } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Home } from './components/Home'
import { ProjectDetail } from './components/ProjectDetail'
import { Projects } from './components/Projects'
import { Loader, hasSeenLoader } from './components/shell/Loader'
import { BackgroundReactProvider } from './context/BackgroundReactContext'
import { ThemeProvider } from './context/ThemeContext'
import { TransitionProvider } from './context/TransitionContext'

export default function App(): ReactElement {
  const [showLoader, setShowLoader] = useState<boolean>(() => !hasSeenLoader())

  return (
    <BrowserRouter>
      <ThemeProvider>
        <BackgroundReactProvider>
          {showLoader ? (
            <Loader onComplete={() => setShowLoader(false)} />
          ) : (
            <TransitionProvider>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/projects/:slug" element={<ProjectDetail />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </TransitionProvider>
          )}
        </BackgroundReactProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}