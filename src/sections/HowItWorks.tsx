import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Mic, MousePointerClick, Video } from 'lucide-react'
import { callLink, site } from '../lib/site'
import { useRef } from 'react'
import { Reveal } from '../components/Reveal'
import { SectionHeader } from '../components/SectionHeader'

const STEPS = [
  { icon: MousePointerClick, title: 'Pick her', body: 'Four companions, one for every mood.' },
  { icon: Mic, title: 'Tap call', body: 'Opens in your browser. No sign-up.' },
  { icon: Video, title: 'Talk', body: 'She answers out loud. Camera is your choice.' },
]

export function HowItWorks() {
  const ref = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] })
  const p = useTransform(scrollYProgress, [0, 1], [0, 1])
  return (
    <section id="how" className="relative py-20 sm:py-28">
      <div className="container-x">
        <SectionHeader eyebrow="How it works" title="Three taps to hello." align="center" />
        <ol ref={ref} className="relative mt-16 grid gap-12 md:grid-cols-3 md:gap-6">
          {/* the connecting line: horizontal on desktop, vertical on mobile */}
          <div aria-hidden className="absolute top-8 left-[16.6%] hidden h-px w-[66.6%] bg-line-2 md:block">
            <motion.div style={{ scaleX: reduce ? 1 : p }} className="h-full origin-left bg-gradient-to-r from-aurora-soft to-cyan" />
          </div>
          <div aria-hidden className="absolute top-8 bottom-8 left-8 w-px bg-line-2 md:hidden">
            <motion.div style={{ scaleY: reduce ? 1 : p }} className="h-full origin-top bg-gradient-to-b from-aurora-soft to-cyan" />
          </div>
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <Reveal as="li" key={title} delay={i * 0.12} className="relative flex items-start gap-5 md:flex-col md:items-center md:text-center">
              <span className="relative z-10 grid h-16 w-16 shrink-0 place-items-center rounded-full border border-line-2 bg-space-2">
                <Icon size={26} strokeWidth={1.6} className="text-aurora-soft" />
                <span className="absolute -top-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-space-3 text-[12px] font-semibold text-ink-2 ring-1 ring-line-2">{i + 1}</span>
              </span>
              <div>
                <h3 className="text-[22px] font-semibold tracking-[-0.012em]">{title}</h3>
                <p className="mt-1 text-[16px] text-ink-2">{body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
        <div className="mt-14 flex flex-col items-center gap-3">
          <a href={callLink('aiko')} data-cta="how" className="btn btn-primary h-[56px] px-9 text-[17px] font-semibold">
            Start free call <ArrowRight size={19} />
          </a>
          <p className="text-[14px] text-ink-3">{site.freeMinutes} free minutes a day · No sign-up</p>
        </div>
      </div>
    </section>
  )
}
