import { Check } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { SectionHeader } from '../components/SectionHeader'
import { aboutLines } from '../lib/seoData'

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
      </div>
    </section>
  )
}
