import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import RubberSegment from '../components/reactbits/RubberSegment'
import { SectionHeader } from '../components/SectionHeader'
import { Wave } from '../components/Wave'

const LANGS = [
  { id: 'en', chip: 'English', line: 'How was your day, really?', lang: 'en' },
  { id: 'hi', chip: 'हिंदी', line: 'आज का दिन कैसा था?', lang: 'hi' },
  { id: 'hing', chip: 'Hinglish', line: 'Aaj ka din kaisa tha, sach batao?', lang: 'hi-Latn' },
  { id: 'es', chip: 'Español', line: '¿Cómo estuvo tu día, de verdad?', lang: 'es' },
]

const ITEMS = LANGS.map((l) => ({ value: l.id, label: <span lang={l.lang}>{l.chip}</span> }))

export function Languages() {
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(true)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!auto || reduce) return
    const t = window.setInterval(() => setI((v) => (v + 1) % LANGS.length), 3600)
    return () => window.clearInterval(t)
  }, [auto, reduce])
  const cur = LANGS[i]

  return (
    <section className="relative py-20 sm:py-28">
      <div className="container-x">
        <SectionHeader eyebrow="Speaks your language" title="Talk the way you talk." align="center" />
        {/* Any touch or key on the control ends the auto-rotate, before it can move the thumb mid-gesture. */}
        <div className="mt-10 flex justify-center" onPointerDownCapture={() => setAuto(false)} onKeyDownCapture={() => setAuto(false)}>
          <RubberSegment
            aria-label="Languages"
            items={ITEMS}
            value={cur.id}
            onChange={(_, k) => { setI(k); setAuto(false) }}
            trackColor="var(--color-background-surface)"
            thumbColor="var(--violet)"
            textColor="var(--color-text-primary)"
            activeTextColor="var(--on-brand)"
            size="xl"
            radius={26}
            equalSlots={false}
          />
        </div>
        <div className="mx-auto mt-10 max-w-[760px] rounded-[28px] border border-line bg-space-2/70 px-6 py-10 text-center sm:px-12 sm:py-14">
          <div className="mx-auto mb-6 h-7 w-40"><Wave bars={26} /></div>
          {/* All four lines share one grid cell, so the tallest sets the height and nothing jumps. */}
          <div aria-hidden className="grid place-items-center">
            {LANGS.map((l, k) => (
              <motion.p
                key={l.id}
                lang={l.lang}
                initial={false}
                animate={k === i ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: 8, filter: 'blur(6px)' }}
                transition={reduce ? { duration: 0 } : k === i ? { duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] } : { duration: 0.22 }}
                className="col-start-1 row-start-1 rounded-2xl bg-space/80 px-5 py-3 text-[clamp(1.4rem,3.6vw,2.2rem)] leading-snug font-semibold tracking-[-0.015em]"
              >
                {l.line}
              </motion.p>
            ))}
          </div>
          {/* Read aloud only for a language the visitor chose, not on every auto-rotate. */}
          <p className="sr-only" lang={cur.lang} aria-live={auto ? 'off' : 'polite'}>{cur.line}</p>
        </div>
      </div>
    </section>
  )
}
