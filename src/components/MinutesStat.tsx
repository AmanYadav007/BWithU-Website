import { animate, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { POLL_MS, fetchTotals } from '../lib/totals'

/**
 * "<N> minutes of real conversations and counting": the real total from the app server, refreshed every few minutes,
 * counted up once (not under reduced motion). The slot keeps a fixed height, so nothing jumps when it appears.
 * Shows nothing until a real number at or above MIN_MINUTES_TO_SHOW arrives. A failed refresh keeps the last good number.
 * "N talking right now" appears only when at least one call is live.
 */
export function MinutesStat({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion()
  const [minutes, setMinutes] = useState<number | null>(null)
  const [live, setLive] = useState<number | null>(null)
  const [shown, setShown] = useState(0)
  const from = useRef(0)

  useEffect(() => {
    const ctrl = new AbortController()
    let timer = 0
    const tick = async () => {
      if (!document.hidden) {
        const t = await fetchTotals(ctrl.signal)
        if (t) {
          setMinutes(t.minutes)
          setLive(t.live)
        }
      }
      if (!ctrl.signal.aborted) timer = window.setTimeout(tick, POLL_MS)
    }
    tick()
    return () => {
      ctrl.abort()
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (minutes === null) return
    if (reduce) {
      from.current = minutes
      setShown(minutes)
      return
    }
    const controls = animate(from.current, minutes, {
      duration: from.current === 0 ? 1.8 : 1.1,
      ease: 'easeOut',
      onUpdate: (v) => {
        from.current = v
        setShown(Math.round(v))
      },
    })
    return () => controls.stop()
  }, [minutes, reduce])

  const ready = minutes !== null
  return (
    <div className={`min-h-[44px] text-[14px] leading-[22px] text-ink-3 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'} ${className}`} aria-live="off">
      {ready && (
        <>
          <p>
            <span className="font-semibold tabular-nums text-ink-2">{shown.toLocaleString('en-US')}</span> minutes of real conversations, and counting
          </p>
          {live !== null && (
            <p className="mt-0.5 flex items-center justify-center gap-2 lg:justify-start">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#4ade80] shadow-[0_0_6px_#4ade80]" />
              {live === 1 ? '1 person is talking right now' : `${live} people are talking right now`}
            </p>
          )}
        </>
      )}
    </div>
  )
}
