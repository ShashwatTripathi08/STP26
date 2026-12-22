import { createContext, useContext } from 'react'
import type { HTMLAttributes, ReactElement, ReactNode } from 'react'

type HoverProps = (key: string, strength: number) => HTMLAttributes<HTMLElement>

interface BackgroundReactContextValue {
  hoverProps: HoverProps
}

const BackgroundReactContext = createContext<BackgroundReactContextValue | null>(null)

interface BackgroundReactProviderProps {
  children: ReactNode
}

export function BackgroundReactProvider({ children }: BackgroundReactProviderProps): ReactElement {
  const hoverProps: HoverProps = () => ({})
  return <BackgroundReactContext.Provider value={{ hoverProps }}>{children}</BackgroundReactContext.Provider>
}

export function useBackgroundReact(): BackgroundReactContextValue {
  const context = useContext(BackgroundReactContext)
  if (!context) {
    throw new Error('useBackgroundReact must be used inside BackgroundReactProvider')
  }
  return context
}