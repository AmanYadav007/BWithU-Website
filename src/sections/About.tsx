import { Check } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { SectionHeader } from '../components/SectionHeader'
import { aboutLines, journey } from '../lib/seoData'
import { FounderNote } from './Founder'

export function About() {
  return (
    <section id="about" className="relative py-20 sm:py-28">
      <div className="container-x">
        <SectionHeader eyebrow="About" title="Someone always there to talk to.">
          {aboutLines.what}
        </SectionHeader>
        <Reveal className="mt-10 max-w-2xl">
          <p className="text-[18px] leading-relaxed text-ink-2">{aboutLines.why}</p>
          <ul className="mt-8 space-y-4">
            {aboutLines.different.map((l) => (
              <li key={l} className="flex items-start gap-3 text-[17px] text-ink">
                <Check aria-hidden size={20} className="mt-0.5 shrink-0 text-cyan" />
                {l}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal className="mt-16 max-w-2xl">
          <h3 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-ink-3">Our journey</h3>
          <ol className="mt-6 border-l border-line-2">
            {journey.map((j) => (
              <li key={j.when} className="relative pb-9 pl-7 last:pb-0">
                <span aria-hidden className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full bg-aurora" />
                <p className="text-[13.5px] text-ink-3">{j.when}</p>
                <p className="mt-1 text-[19px] font-semibold tracking-[-0.01em] text-ink">{j.title}</p>
                <p className="mt-1 text-[16px] leading-relaxed text-ink-2">{j.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
        <FounderNote />
      </div>
    </section>
  )
}
