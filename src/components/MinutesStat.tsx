import { animate, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useTotals } from '../lib/useTotals'

const LABEL = 'minutes of real conversations, and counting'
const format = (n: number) => n.toLocaleString('en-US')

/** The number, counted up once it is allowed to start. Screen readers get the final value only. */
function Count({ value, start = true }: { value: number; start?: boolean }) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(0)
  const from = useRef(0)

  useEffect(() => {
    if (!start || reduce) return
    const controls = animate(from.current, value, {
      duration: from.current === 0 ? 1.8 : 1.1,
      ease: 'easeOut',
      onUpdate: (v) => {
        from.current = v
        setShown(Math.round(v))
      },
    })
    return () => controls.stop()
  }, [value, start, reduce])

  return (
    <>
      {/* The invisible final value holds the width, so the digits counting up move nothing around them. */}
      <span aria-hidden className="inline-grid tabular-nums">
        <span className="invisible [grid-area:1/1]">{format(value)}</span>
        <span className={`[grid-area:1/1] ${start || reduce ? '' : 'invisible'}`}>{format(reduce ? value : shown)}</span>
      </span>
      <span className="sr-only">{format(value)}</span>
    </>
  )
}

/** Brand-colour dot: the total is growing. Green is kept for "someone is talking right now". */
function Dot({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden className={`relative inline-flex h-2 w-2 flex-none ${className}`}>
      <span className="absolute inset-0 animate-ping rounded-full bg-cyan opacity-60 motion-reduce:animate-none" />
      <span className="relative h-2 w-2 rounded-full bg-cyan" />
    </span>
  )
}

function Live({ live, className = '' }: { live: number; className?: string }) {
  return (
    <p className={`flex items-center gap-2 text-ink-3 ${className}`}>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#4ade80] shadow-[0_0_6px_#4ade80]" />
      {live === 1 ? '1 person is talking right now' : `${live} people are talking right now`}
    </p>
  )
}

/**
 * Small version, under the hero call button. The slot keeps a fixed height, so nothing jumps when the number arrives.
 * Shows nothing until a real number at or above MIN_MINUTES_TO_SHOW arrives.
 */
export function MinutesStat({ className = '' }: { className?: string }) {
  const t = useTotals()
  const ready = t.status === 'ready'
  return (
    <div className={`flex min-h-[58px] flex-col items-center transition-opacity duration-700 lg:items-start ${ready ? 'opacity-100' : 'opacity-0'} ${className}`}>
      {ready && (
        <>
          <p className="flex items-center gap-2.5">
            <Dot />
            <span className="text-[34px] leading-[40px] font-bold tracking-[-0.03em] text-ink">
              <Count value={t.minutes} />
            </span>
            <span className="max-w-[24ch] text-left text-[13px] leading-[17px] font-medium text-balance text-ink-2">{LABEL}</span>
          </p>
          {t.live !== null && <Live live={t.live} className="text-[13px] leading-[18px]" />}
        </>
      )}
    </div>
  )
}

/**
 * The big moment: a quiet band with the number. Space is held while the first answer is on its way; if there is
 * no number to show, the band is not there at all, even if a later refresh succeeds. The count starts when it scrolls into view.
 * `showLive`: only one place per page says who is talking right now ('mobile': the hero says it on desktop only).
 */
export function MinutesBand({ showLive = false }: { showLive?: boolean | 'mobile' }) {
  const t = useTotals()
  const ref = useRef<HTMLElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.5 })
  // Once the band has been left out it stays out for this page view: it must not push the page down later.
  const [dropped, setDropped] = useState(false)
  if (t.status === 'hidden' && !dropped) setDropped(true)
  if (dropped || t.status === 'hidden') return null
  return (
    <section ref={ref} aria-label="Minutes talked on BwithU" className="relative py-6 sm:py-10">
      <div className="container-x flex min-h-[200px] flex-col items-center justify-center text-center sm:min-h-[236px]">
        {t.status === 'ready' && (
          <>
            <p className="text-[clamp(6rem,26vw,10rem)] leading-none font-bold tracking-[-0.05em] text-ink">
              <Count value={t.minutes} start={seen} />
            </p>
            <p className="mt-3 max-w-[24ch] text-[clamp(1.15rem,2.4vw,1.5rem)] leading-snug font-semibold text-balance text-ink-2 sm:max-w-none">
              <Dot className="mr-2.5 mb-0.5 align-middle" />
              {LABEL}
            </p>
            {showLive && t.live !== null && (
              <Live live={t.live} className={`mt-3 text-[14px] ${showLive === 'mobile' ? 'lg:hidden' : ''}`} />
            )}
          </>
        )}
      </div>
    </section>
  )
}
