import { useReducedMotion } from 'framer-motion'
import { ArrowRight, Play } from 'lucide-react'
import { useEffect } from 'react'
import BlurText from '../components/reactbits/BlurText'
import { callLink, site } from '../lib/site'
import { AuroraFlow } from '../components/AuroraFlow'
import { MinutesStat } from '../components/MinutesStat'

/** The face shown in the clip; the main button calls her (the app opens with her picked). */
const HERO_FACE = 'aiko'

/**
 * Hero v4 (10 Dec 2026): what BwithU is + ONE button into the app. The visual is a muted, looping clip of a real call
 * (real app footage, captions on screen), so it shows the product without being something visitors try to talk to.
 * The old hero ran a 30-second call right here; people talked to it, got cut off and never reached the app. v4 labels the
 * clip as a preview (visitors still thought the hero was the call), and the one big button says the call happens in the app.
 */
export function Hero({ onFace }: { onFace: (id: string) => void }) {
  const reduce = useReducedMotion()
  useEffect(() => onFace(HERO_FACE), [onFace])

  return (
    <section id="top" className="relative overflow-x-clip pt-[92px] pb-14 sm:pt-28 lg:flex lg:min-h-[100svh] lg:items-center lg:pt-24 lg:pb-16">
      <AuroraFlow />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-space/60 via-space/10 to-transparent" />

      <div className="container-x relative grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,400px)] lg:gap-16">
        <div className="text-center lg:text-left">
          <h1 className="text-[clamp(2.2rem,7.5vw,3.1rem)] sm:text-[clamp(2.5rem,5vw,3.7rem)] lg:text-[clamp(2.7rem,4vw,4rem)] leading-[1.03] font-semibold tracking-[-0.03em]">
            <BlurText text="Say hi." trigger="load" animateBy="words" delay={90} className="justify-center lg:justify-start" />
            <span className="text-gradient block">She’s right here.</span>
            <span className="sr-only"> An AI companion you can video-call, in English, Hindi, Hinglish and Spanish.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-[30ch] text-[17px] text-ink-2 lg:mx-0 lg:text-[19px]">
            A face-to-face call with an AI companion, right in your browser.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 lg:items-start">
            <a href={callLink(HERO_FACE)} data-cta="hero" className="btn btn-primary h-[58px] w-full max-w-[320px] px-9 text-[17px] font-semibold sm:w-auto">
              Start your free call <ArrowRight size={19} />
            </a>
            <p className="text-[14px] text-ink-3">{site.freeMinutes} free minutes a day · no sign-up · English, Hindi &amp; Spanish</p>
            <MinutesStat className="!text-ink-3/80" />
          </div>
        </div>

        <div className="mx-auto w-full max-w-[300px] sm:max-w-[340px] lg:max-w-none">
          <p className="mb-3 flex items-center justify-center gap-2 text-[13px] font-medium text-ink-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line-2 bg-space-2/80 px-3 py-1"><Play size={11} fill="currentColor" /> Preview</span>
          </p>
          <a
            href={callLink(HERO_FACE)}
            data-cta="hero-preview"
            aria-label="Start your free call in the app"
            className="group relative block aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-[32px] bg-space-2 shadow-[0_0_0_1px_rgb(245_247_255/0.12),0_50px_110px_-30px_rgb(0_0_0/0.95)] sm:rounded-[40px]"
          >
            {reduce ? (
              <img src="/hero/real-call-human-poster.jpg" alt="A video call between a person and Aiko, the BwithU companion." className="h-full w-full object-cover" />
            ) : (
              <video
                className="h-full w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/hero/real-call-human-poster.jpg"
                aria-hidden
              >
                <source src="/hero/real-call-human.webm" type="video/webm" />
                <source src="/hero/real-call-human.mp4" type="video/mp4" />
              </video>
            )}
            {/* The footage has real call buttons baked in: fade them so it reads as a picture, not a control panel. */}
            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-space via-space/85 to-transparent" />
            <span aria-hidden className="absolute inset-0 grid place-items-center bg-space/45 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100">
              <span className="btn btn-primary h-[52px] px-6 text-[16px] font-semibold">Talk to Aiko in the app <ArrowRight size={18} /></span>
            </span>
          </a>
          <p className="mt-4 text-center text-[13px] text-ink-3">Preview only. Your call happens in the app.</p>
        </div>
      </div>
    </section>
  )
}
