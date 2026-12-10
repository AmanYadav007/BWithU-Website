import { animate, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { POLL_MS, fetchMinutes } from '../lib/totals'

/**
 * "<N> minutes of conversation so far": the real total from the app server, polled every 30 s, counted up smoothly.
 * Renders nothing until a real number at or above MIN_MINUTES_TO_SHOW arrives, and hides again if a later fetch fails.
 */
export function MinutesStat({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion()
  const [target, setTarget] = useState<number | null>(null)
  const [shown, setShown] = useState(0)
  const from = useRef(0)

  useEffect(() => {
    const ctrl = new AbortController()
    let timer = 0
    const tick = async () => {
      if (!document.hidden) setTarget(await fetchMinutes(ctrl.signal))
      if (!ctrl.signal.aborted) timer = window.setTimeout(tick, POLL_MS)
    }
    tick()
    return () => {
      ctrl.abort()
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (target === null) {
      from.current = 0
      return
    }
    if (reduce) {
      from.current = target
      setShown(target)
      return
    }
    const controls = animate(from.current, target, {
      duration: from.current === 0 ? 1.6 : 1.1,
      ease: 'easeOut',
      onUpdate: (v) => {
        from.current = v
        setShown(Math.round(v))
      },
    })
    return () => controls.stop()
  }, [target, reduce])

  if (target === null) return null
  return (
    <p className={`text-[14px] text-ink-3 ${className}`} aria-live="off">
      <span className="font-semibold tabular-nums text-ink-2">{shown.toLocaleString('en-US')}</span> minutes of conversation so far
    </p>
  )
}
