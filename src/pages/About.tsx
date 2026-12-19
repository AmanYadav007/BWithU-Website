import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { ArrowRight, Github, Globe, Instagram, Languages, Linkedin, ShieldCheck, Sparkles, Twitter } from 'lucide-react'
import { useRef } from 'react'
import { AuroraFlow } from '../components/AuroraFlow'
import { Background } from '../components/Background'
import { Footer } from '../components/Footer'
import { Nav } from '../components/Nav'
import { Reveal } from '../components/Reveal'
import { SectionHeader } from '../components/SectionHeader'
import SpotlightCard from '../components/reactbits/SpotlightCard'
import { FACES } from '../lib/companions'
import { aboutLines, founder, founderLines, founderSocials, journey } from '../lib/seoData'
import { callLink, site } from '../lib/site'

const DIFFERENT = [
  { Icon: Languages, title: 'Speaks your language', text: aboutLines.different[0] },
  { Icon: ShieldCheck, title: 'Private by design', text: aboutLines.different[1] },
  { Icon: Globe, title: 'Nothing to install', text: aboutLines.different[2] },
  { Icon: Sparkles, title: 'Free, every day', text: aboutLines.different[3] },
]

const SOCIAL_ICONS = { linkedin: Linkedin, x: Twitter, instagram: Instagram, github: Github } as const
const SOCIAL_NAMES = { linkedin: 'LinkedIn', x: 'X', instagram: 'Instagram', github: 'GitHub' } as const

function CallButton({ className = '' }: { className?: string }) {
  return (
    <a href={callLink('aiko')} className={`btn btn-primary h-[60px] w-full max-w-[320px] px-9 text-[17px] font-semibold sm:w-auto ${className}`}>
      Start your free call <ArrowRight size={19} />
    </a>
  )
}

function Hero() {
  return (
    <section className="relative flex min-h-[86svh] items-center overflow-hidden pt-28 pb-20 lg:pt-36">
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
        <Reveal delay={0.24} className="mt-10 flex flex-col items-center gap-4">
          <CallButton />
          <p className="text-[14px] text-ink-3">{site.freeMinutes} free minutes a day · No sign-up</p>
        </Reveal>
      </div>
    </section>
  )
}

function Different() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="container-x">
        <SectionHeader eyebrow="What makes it different" title="Simple. Private. Yours." align="center" />
        <ul className="mx-auto mt-14 grid max-w-[1000px] gap-5 sm:grid-cols-2">
          {DIFFERENT.map(({ Icon, title, text }, i) => (
            <Reveal as="li" key={title} delay={i * 0.08}>
              <SpotlightCard spotlightColor="rgb(155 77 255)" intensity={0.16} className="glass h-full !rounded-[28px] !p-8 sm:!p-10">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-line-2 bg-white/[0.04]">
                  <Icon size={24} strokeWidth={1.6} className="text-cyan-soft" />
                </span>
                <h3 className="mt-8 text-[24px] leading-tight font-semibold tracking-[-0.015em]">{title}</h3>
                <p className="mt-3 text-[17px] leading-relaxed text-ink-2">{text}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </ul>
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
      <div className="container-x grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        <Reveal className="relative mx-auto w-full max-w-[580px]">
          <div aria-hidden className="absolute -inset-8 rounded-[48px] opacity-70 blur-3xl" style={{ background: 'radial-gradient(60% 50% at 20% 15%, rgb(155 77 255 / 0.45), transparent), radial-gradient(55% 45% at 85% 90%, rgb(56 189 248 / 0.3), transparent)' }} />
          <figure className="relative rounded-[36px] bg-gradient-to-br from-aurora/70 via-white/10 to-cyan/60 p-px shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)]">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[35px] bg-space-2">
              <img
                src={founder.photo}
                alt={founder.alt}
                width={1080}
                height={1440}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent from-50% via-space/60 via-70% to-space" />
              <div aria-hidden className="absolute inset-0 mix-blend-soft-light" style={{ background: 'linear-gradient(140deg, rgb(155 77 255 / 0.35), transparent 45%, rgb(56 189 248 / 0.3))' }} />
              <figcaption className="absolute inset-x-0 bottom-0 p-7 sm:p-10">
                <blockquote className="text-[clamp(2.6rem,7vw,4.25rem)] leading-[0.95] font-bold tracking-[-0.04em] text-ink">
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

        <div>
          <Reveal>
            <span className="eyebrow">The founder</span>
            <h2 className="h2 mt-4">Built in India, by one person.</h2>
          </Reveal>
          <ul className="mt-10 space-y-6">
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
    </section>
  )
}

function FinalBand() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="container-x">
        <Reveal className="relative overflow-hidden rounded-[36px] border border-line-2 bg-space-2 px-6 py-16 text-center sm:py-24">
          <div aria-hidden className="glow-aurora pointer-events-none absolute top-[-40%] left-1/2 h-[120%] w-[80%] -translate-x-1/2 opacity-60" />
          <div className="relative">
            <div className="mx-auto flex w-fit -space-x-4">
              {FACES.map((f) => (
                <img key={f.id} src={f.image} alt="" width={76} height={76} className="h-[60px] w-[60px] rounded-full border-[3px] border-space-2 object-cover object-[50%_25%] sm:h-[76px] sm:w-[76px]" />
              ))}
            </div>
            <h2 className="mx-auto mt-8 max-w-3xl text-[clamp(2.3rem,6vw,4.25rem)] leading-[1.04] font-semibold tracking-[-0.03em]">
              Say hi. <span className="text-gradient">She’s waiting.</span>
            </h2>
            <CallButton className="mt-10" />
            <p className="mt-5 text-[14px] text-ink-3">{site.freeMinutes} free minutes a day · No sign-up</p>
          </div>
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
        <Different />
        <Journey />
        <Founder />
        <FinalBand />
      </main>
      <Footer />
    </>
  )
}
