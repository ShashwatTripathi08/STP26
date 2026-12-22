import { useEffect, useState } from 'react'
import { LOADER_DONE_EVENT, hasSeenLoader } from '../components/shell/Loader'

const SAFETY_TIMEOUT_MS = 5500

export function useSiteReady(): boolean {
  const [ready, setReady] = useState<boolean>(hasSeenLoader)

  useEffect(() => {
    if (hasSeenLoader()) {
      setReady(true)
      return undefined
    }
    const handleDone = (): void => {
      setReady(true)
    }
    window.addEventListener(LOADER_DONE_EVENT, handleDone)
    const safety = window.setTimeout(handleDone, SAFETY_TIMEOUT_MS)
    return () => {
      window.removeEventListener(LOADER_DONE_EVENT, handleDone)
      window.clearTimeout(safety)
    }
  }, [])

  return ready
}