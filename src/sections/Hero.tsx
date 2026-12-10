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
            <MinutesStat />
            <a href="#companions" className="text-[15px] text-ink-2 underline decoration-line-2 underline-offset-4 transition-colors hover:text-ink">
              Meet the four
            </a>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[300px] sm:max-w-[340px] lg:max-w-none">
          <p className="mb-3 flex items-center justify-center gap-2 text-[13px] font-medium text-ink-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line-2 bg-space-2/80 px-3 py-1"><Play size={11} fill="currentColor" /> Preview</span>
            This is what a call looks like
          </p>
          <div className="pointer-events-none relative aspect-[9/16] w-full overflow-hidden rounded-[32px] bg-space-2 shadow-[0_0_0_1px_rgb(245_247_255/0.12),0_50px_110px_-30px_rgb(0_0_0/0.95)] sm:rounded-[40px]">
            {reduce ? (
              <img src="/hero/real-call-poster.jpg" alt="A real BwithU call: Aiko on screen, with captions." className="h-full w-full object-cover" />
            ) : (
              <video
                className="h-full w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                poster="/hero/real-call-poster.jpg"
                aria-label="A real BwithU call: Aiko's face smiles and talks while captions show what she says."
              >
                <source src="/hero/real-call.webm" type="video/webm" />
                <source src="/hero/real-call.mp4" type="video/mp4" />
              </video>
            )}
          </div>
          <p className="mt-3 text-center text-[13px] text-ink-3">Just a video, you can’t talk to it here. Tap “Start your free call” to talk to her in the app.</p>
        </div>
      </div>
    </section>
  )
}
