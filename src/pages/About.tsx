import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { Github, Instagram, Linkedin, Twitter } from 'lucide-react'
import { useRef } from 'react'
import { AuroraFlow } from '../components/AuroraFlow'
import { Background } from '../components/Background'
import { Footer } from '../components/Footer'
import { MinutesBand } from '../components/MinutesStat'
import { Nav } from '../components/Nav'
import { Reveal } from '../components/Reveal'
import { SectionHeader } from '../components/SectionHeader'
import { aboutLines, companyFacts, thanks, founder, founderLines, founderSocials, journey } from '../lib/seoData'

const SOCIAL_ICONS = { linkedin: Linkedin, x: Twitter, instagram: Instagram, github: Github } as const
const SOCIAL_NAMES = { linkedin: 'LinkedIn', x: 'X', instagram: 'Instagram', github: 'GitHub' } as const

function Hero() {
  return (
    <section className="relative flex min-h-[60svh] items-center overflow-hidden pt-32 pb-12 lg:pt-40">
      <div aria-hidden className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_45%,transparent)]">
        <AuroraFlow />
      </div>
      <div className="container-x relative text-center">
        <Reveal>
          <span className="eyebrow">About BwithU</span>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="mx-auto mt-6 max-w-[14ch] text-[clamp(3.25rem,10vw,7rem)] leading-[0.98] font-bold tracking-[-0.04em]">
            Someone <span className="text-gradient">always there</span> to talk to.
          </h1>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mx-auto mt-8 max-w-lg text-balance text-[clamp(1.1rem,2vw,1.3rem)] leading-relaxed text-ink-2">
            {aboutLines.what.split('. ')[0]}. {aboutLines.why.split('. ')[1]}
          </p>
        </Reveal>
      </div>
    </section>
  )
}

/**
 * Startup programs BwithU was accepted into. Every logo is the official file, unaltered, so all four sit on
 * the same white tile (there is no official light-on-dark AWS Activate logo). Widths are tuned for equal weight.
 */
const PROGRAMS = [
  { name: 'NVIDIA Inception', src: '/partners/nvidia-inception.webp', alt: 'NVIDIA Inception Program member', width: 720, height: 311, size: 'max-w-[168px]' },
  { name: 'AWS Activate', src: '/partners/aws-activate.png', alt: 'AWS Activate', width: 253, height: 69, size: 'max-w-[136px]' },
  { name: 'Cartesia Startups Grant', src: '/partners/cartesia-startups.svg', alt: 'Cartesia Startups', width: 604, height: 62, size: 'max-w-[196px]' },
  { name: 'Sarvam Startup Program', src: '/partners/sarvam.svg', alt: 'Sarvam', width: 202, height: 32, size: 'max-w-[136px]' },
]

function Programs() {
  return (
    <Reveal className="mx-auto mt-16 max-w-5xl text-center">
      <h3 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-ink-3">Startup programs</h3>
      <p className="mt-2 text-[17px] text-ink-2">BwithU has been accepted into these programs.</p>
      <ul className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {PROGRAMS.map((p) => (
          <li key={p.name}>
            <div className="flex h-24 items-center justify-center rounded-2xl bg-white px-3 sm:h-28 sm:px-4">
              <img src={p.src} alt={p.alt} width={p.width} height={p.height} loading="lazy" className={`h-auto w-full ${p.size}`} />
            </div>
            <p className="mt-3 text-[13px] leading-snug font-medium text-ink-3">{p.name}</p>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

function Company() {
  return (
    <section className="relative py-16 sm:py-24">
      <div className="container-x">
        <SectionHeader eyebrow="The company" title="BwithU at a glance." align="center" />
        <Reveal className="mx-auto mt-12 max-w-3xl">
          <dl className="grid grid-cols-1 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white/[0.02] sm:grid-cols-2 sm:divide-y-0">
            {companyFacts.map((f, i) => (
              <div
                key={f.label}
                className={`px-7 py-6 ${i >= 2 ? 'sm:border-t sm:border-line' : ''} ${i % 2 === 1 ? 'sm:border-l sm:border-line' : ''}`}
              >
                <dt className="text-[13px] font-semibold uppercase tracking-[0.14em] text-ink-3">{f.label}</dt>
                <dd className="mt-2 text-[18px] font-semibold text-ink">
                  {f.label === 'Contact' ? <a href={`mailto:${f.value}`} className="hover:text-aurora">{f.value}</a> : f.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <Programs />
      </div>
    </section>
  )
}

function Journey() {
  const list = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 75%', 'end 55%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 })
  return (
    <section className="relative py-20 sm:py-28">
      <div className="container-x">
        <SectionHeader eyebrow="Our journey" title="From a diary to a face." align="center" />
        <ol ref={list} className="relative mx-auto mt-16 max-w-[680px] pl-12 sm:pl-16">
          <span aria-hidden className="absolute top-2 bottom-2 left-[11px] w-px bg-line-2 sm:left-[15px]" />
          <motion.span
            aria-hidden
            style={{ scaleY: reduce ? 1 : fill }}
            className="absolute top-2 bottom-2 left-[11px] w-px origin-top bg-gradient-to-b from-aurora via-iris to-cyan shadow-[0_0_12px_rgb(155_77_255/0.8)] sm:left-[15px]"
          />
          {journey.map((j, i) => (
            <Reveal as="li" key={j.title} delay={0.05} className="relative pb-14 last:pb-0">
              <span aria-hidden className="absolute top-1.5 -left-12 grid h-[23px] w-[23px] place-items-center sm:-left-16 sm:h-[31px] sm:w-[31px]">
                <span className="absolute inset-0 rounded-full bg-aurora/25 blur-[6px]" />
                <span
                  className={`relative h-3 w-3 rounded-full sm:h-3.5 sm:w-3.5 ${i === journey.length - 1 ? 'bg-cyan shadow-[0_0_18px_4px_rgb(56_189_248/0.6)]' : 'bg-aurora shadow-[0_0_16px_3px_rgb(155_77_255/0.6)]'}`}
                />
              </span>
              <p className="text-[13px] font-semibold tracking-[0.14em] text-ink-3 uppercase">{j.when}</p>
              <h3 className="mt-2 text-[clamp(1.6rem,3.4vw,2.25rem)] leading-tight font-semibold tracking-[-0.02em]">{j.title}</h3>
              <p className="mt-3 text-[18px] leading-relaxed text-ink-2">{j.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Founder() {
  const socials = (Object.entries(founderSocials) as [keyof typeof founderSocials, string][]).filter(([, u]) => u)
  return (
    <section className="relative overflow-x-clip py-20 sm:py-28">
      <div className="container-x grid items-start gap-12 lg:gap-16">
        <Reveal className="relative mx-auto w-full max-w-[1100px]">
          <div aria-hidden className="absolute -inset-8 rounded-[48px] opacity-70 blur-3xl" style={{ background: 'radial-gradient(60% 50% at 20% 15%, rgb(155 77 255 / 0.45), transparent), radial-gradient(55% 45% at 85% 90%, rgb(56 189 248 / 0.3), transparent)' }} />
          <figure className="relative rounded-[36px] bg-gradient-to-br from-aurora/70 via-white/10 to-cyan/60 p-px shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[35px] bg-space-2 sm:aspect-[16/9]">
              <img
                src="/founder/aman-yadav-stage.webp"
                alt={founder.alt}
                width={1672}
                height={941}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-[78%_30%] sm:object-center"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent from-55% via-space/50 via-75% to-space/95" />
              <div aria-hidden className="absolute inset-0 mix-blend-soft-light" style={{ background: 'linear-gradient(140deg, rgb(155 77 255 / 0.35), transparent 45%, rgb(56 189 248 / 0.3))' }} />
              <figcaption className="absolute inset-x-0 bottom-0 p-7 sm:p-10">
                <blockquote className="text-[clamp(2.4rem,6vw,4.5rem)] leading-[0.95] font-bold tracking-[-0.04em] text-ink">
                  “{founder.motto}”
                </blockquote>
                <p className="mt-4 flex items-center gap-3 text-[15px] font-medium text-ink-2">
                  <span aria-hidden className="h-px w-8 bg-gradient-to-r from-aurora to-cyan" />
                  {founder.name}, {founder.role}
                </p>
              </figcaption>
            </div>
          </figure>
        </Reveal>

        <div className="mx-auto w-full max-w-[1100px] lg:grid lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <Reveal>
            <span className="eyebrow">The founder</span>
            <h2 className="h2 mt-4">Built in India, by one person.</h2>
          </Reveal>
          <div>
          <ul className="mt-10 space-y-6 lg:mt-0">
            {founderLines.map((line, i) => (
              <Reveal as="li" key={line} delay={0.08 * (i + 1)} className="flex gap-4 border-t border-line pt-6 text-[clamp(1.15rem,2vw,1.35rem)] leading-snug text-ink">
                <span aria-hidden className="mt-2.5 h-2 w-2 flex-none rounded-full bg-gradient-to-br from-aurora to-cyan" />
                {line}
              </Reveal>
            ))}
          </ul>
          {socials.length > 0 && (
            <Reveal delay={0.3} className="mt-10">
              <ul aria-label={`${founder.name} on social media`} className="flex gap-3">
                {socials.map(([k, u]) => {
                  const Icon = SOCIAL_ICONS[k]
                  return (
                    <li key={k}>
                      <a href={u} target="_blank" rel="noopener me" aria-label={SOCIAL_NAMES[k]} className="grid h-11 w-11 place-items-center rounded-full border border-line-2 bg-white/[0.04] text-ink-2 transition-colors hover:text-ink">
                        <Icon size={18} />
                      </a>
                    </li>
                  )
                })}
              </ul>
            </Reveal>
          )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Thanks() {
  const Row = ({ title, items }: { title: string; items: string[] }) => (
    <div>
      <p className="text-center text-[13px] font-semibold uppercase tracking-[0.14em] text-ink-3">{title}</p>
      <ul className="mt-5 flex flex-wrap justify-center gap-3">
        {items.map((n) => (
          <li key={n} className="rounded-full border border-line-2 bg-white/[0.03] px-5 py-2.5 text-[15px] font-medium text-ink-2">
            {n}
          </li>
        ))}
      </ul>
    </div>
  )
  return (
    <section className="relative py-20 sm:py-28">
      <div className="container-x">
        <SectionHeader eyebrow="Thank you" title="Built with help from great people." align="center">
          BwithU stands on the work of these teams and open-source projects.
        </SectionHeader>
        <Reveal className="mx-auto mt-12 max-w-3xl space-y-10">
          <Row title="Tools and services" items={thanks.partners} />
          <Row title="Open source" items={thanks.openSource} />
        </Reveal>
      </div>
    </section>
  )
}

export default function About() {
  return (
    <>
      <Background />
      <Nav faceId="aiko" />
      <main>
        <Hero />
        <MinutesBand showLive />
        <Company />
        <Journey />
        <Founder />
        <Thanks />
      </main>
      <Footer />
    </>
  )
}
