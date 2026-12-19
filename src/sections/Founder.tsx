import { Github, Instagram, Linkedin, Twitter } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { SectionHeader } from '../components/SectionHeader'
import { founder, founderSocials } from '../lib/seoData'

const icons = [
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'x', label: 'X', Icon: Twitter },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'github', label: 'GitHub', Icon: Github },
] as const

export function Founder() {
  const shown = icons.filter((i) => founderSocials[i.key])
  return (
    <section id="founder" className="relative py-20 sm:py-28">
      <div className="container-x">
        <div className="grid items-center gap-12 md:grid-cols-[minmax(0,320px)_1fr] md:gap-16">
          <Reveal>
            <img
              src={founder.photo}
              alt={founder.alt}
              width={720}
              height={894}
              loading="lazy"
              className="mx-auto w-full max-w-[320px] rounded-3xl border border-line object-cover"
            />
          </Reveal>
          <div>
            <SectionHeader eyebrow="Founder" title={founder.motto} />
            <Reveal className="mt-6 max-w-xl">
              <p className="text-[19px] font-semibold">{founder.name}, founder of BwithU.</p>
              <ul className="mt-5 space-y-3 text-[17px] leading-relaxed text-ink-2">
                <li>Solo founder, building from India.</li>
                <li>Builds with a team of AI agents he manages.</li>
                <li>Asks one question every day: “How would Apple do it?”</li>
                <li>Free first. India first.</li>
              </ul>
              {/* TODO(Aman): longer bio goes here. Send it to the Manager and it will be added. */}
              {shown.length > 0 && (
                <ul className="mt-8 flex gap-3" aria-label="Aman Yadav on social media">
                  {shown.map(({ key, label, Icon }) => (
                    <li key={key}>
                      <a
                        href={founderSocials[key]}
                        target="_blank"
                        rel="noopener me"
                        aria-label={`${label}: Aman Yadav`}
                        className="grid h-11 w-11 place-items-center rounded-full border border-line-2 text-ink-2 transition-colors hover:border-aurora hover:text-ink"
                      >
                        <Icon size={20} aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
