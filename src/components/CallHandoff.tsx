import { useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { handoffFace, isPlainClick } from '../lib/handoff'
import { site } from '../lib/site'

const NAMES: Record<string, string> = { aiko: 'Aiko', maya: 'Maya', elena: 'Elena', zara: 'Zara' }

/**
 * Plain taps on any call link become a short "Calling Aiko…" moment (her face, soft rings) and then the app opens,
 * which continues with "Aiko is here". One continuous call, not a jump to another website. Reduced motion: a quick fade.
 */
export function CallHandoff() {
  const reduce = useReducedMotion()
  const [face, setFace] = useState<string | null>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || !isPlainClick(e) || a.target === '_blank') return
      const f = handoffFace(a.href, site.app)
      if (!f) return
      e.preventDefault()
      setFace(f)
      window.setTimeout(() => window.location.assign(a.href), reduce ? 300 : 1300)
    }
    const onShow = (e: PageTransitionEvent) => e.persisted && setFace(null) // back button from the app
    document.addEventListener('click', onClick)
    window.addEventListener('pageshow', onShow)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('pageshow', onShow)
    }
  }, [reduce])

  if (!face) return null
  const name = NAMES[face]
  return (
    <div role="status" aria-live="polite" className="handoff fixed inset-0 z-[100] grid place-content-center justify-items-center gap-6 bg-space text-center">
      <div className="relative h-[clamp(120px,34vw,180px)] w-[clamp(120px,34vw,180px)]">
        <i aria-hidden className="handoff-ring" />
        <i aria-hidden className="handoff-ring" style={{ animationDelay: '0.6s' }} />
        <img src={`/faces/${face}.jpg`} alt="" className="relative h-full w-full rounded-full object-cover object-[50%_20%] shadow-[0_0_60px_-10px_rgb(155_77_255/0.6)]" />
      </div>
      <p className="text-[22px] font-semibold tracking-[-0.02em] text-ink">
        Calling {name}
        <span aria-hidden className="handoff-dots"><i>.</i><i>.</i><i>.</i></span>
      </p>
    </div>
  )
}
