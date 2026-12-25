import { useEffect, useRef, useState } from 'react'

type Loaded = { Pile: typeof import('./CompanionPile').default; items: typeof import('./pileCompanions').PILE_COMPANIONS }

/** Holds the pile's space and fetches it (and matter-js) only once the visitor scrolls near. */
export function PileStage({ className }: { className: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = useState<Loaded | null>(null)

  useEffect(() => {
    let cancelled = false
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        Promise.all([import('./CompanionPile'), import('./pileCompanions')])
          .then(([c, d]) => {
            if (!cancelled) setLoaded({ Pile: c.default, items: d.PILE_COMPANIONS })
          })
          .catch(() => {}) // decoration only: the call button above works without it
      },
      { rootMargin: '600px 0px' },
    )
    seen.observe(ref.current!)
    return () => {
      cancelled = true
      seen.disconnect()
    }
  }, [])

  return (
    <div ref={ref} className={className}>
      {loaded && <loaded.Pile items={loaded.items} />}
    </div>
  )
}
