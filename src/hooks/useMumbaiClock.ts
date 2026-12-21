import { useEffect, useState } from 'react'

const clockFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

function readClock(): string {
  return clockFormatter.format(new Date())
}

export function useMumbaiClock(): string {
  const [time, setTime] = useState<string>(readClock)

  useEffect(() => {
    let timeoutId = 0

    const schedule = (): void => {
      const msToNextSecond = 1000 - (Date.now() % 1000)
      timeoutId = window.setTimeout(() => {
        setTime(readClock())
        schedule()
      }, msToNextSecond + 5)
    }

    setTime(readClock())
    schedule()

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [])

  return time
}