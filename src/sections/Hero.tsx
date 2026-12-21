import { useReducedMotion } from 'framer-motion'
import { Globe, Languages, Maximize2, Mic, MoreHorizontal, Phone, Video } from 'lucide-react'
import { useEffect } from 'react'
import { MinutesStat } from '../components/MinutesStat'
import { callLink, site } from '../lib/site'

/** The face shown in the clip; the main button calls her (the app opens with her picked). */
const HERO_FACE = 'aiko'

const FEATURES = [
  { Icon: Video, label: `${site.freeMinutes} free minutes a day` },
  { Icon: Globe, label: 'No sign-up' },
  { Icon: Languages, label: 'English, Hindi & Spanish' },
]

/** One looping clip. Reduced motion gets the still poster only. */
function Clip({ name, className, reduce }: { name: string; className: string; reduce: boolean | null }) {
  const poster = `/hero/${name}-poster.jpg`
  if (reduce) return <img src={poster} alt="" aria-hidden className={className} />
  return (
    <video className={className} autoPlay muted loop playsInline preload="metadata" poster={poster} aria-hidden tabIndex={-1}>
      <source src={`/hero/${name}.webm`} type="video/webm" />
      <source src={`/hero/${name}.mp4`} type="video/mp4" />
    </video>
  )
}

/** Round glass button, drawn as decoration (no handlers, no hover). */
function Glass({ children, size = 'h-[clamp(40px,4.2vw,60px)] w-[clamp(40px,4.2vw,60px)]', tone = '' }: { children: React.ReactNode; size?: string; tone?: string }) {
  return (
    <span
      className={`grid place-items-center rounded-full border border-white/15 bg-white/10 text-ink backdrop-blur-md shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] ${size} ${tone}`}
    >
      {children}
    </span>
  )
}

/**
 * Hero v4 (10 Dec 2026): what BwithU is + ONE button into the app. The call window on the right is a decorative ambient
 * loop (like a GIF): chrome is HTML/CSS, only Aiko and the "You" tile are video. The window is also a call link.
 * Theme: Midnight (dark), like the rest of the page and the app. Porcelain is not used here, it would break the page.
 */
export function Hero({ onFace }: { onFace: (id: string) => void }) {
  const reduce = useReducedMotion()
  useEffect(() => onFace(HERO_FACE), [onFace])

  return (
    <section id="top" className="relative overflow-x-clip pt-[68px] pb-4 lg:flex lg:min-h-[100svh] lg:items-center lg:pt-24 lg:pb-16">
      {/* Soft curved aurora sweep behind the window. Static, no animation. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-[10%] top-[8%] h-[85%] w-[70%] rounded-full opacity-90" style={{ background: 'radial-gradient(closest-side, rgb(155 77 255 / 0.28), transparent)' }} />
        <div className="absolute right-[2%] bottom-[-10%] h-[60%] w-[45%] rounded-full" style={{ background: 'radial-gradient(closest-side, rgb(56 189 248 / 0.16), transparent)' }} />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
          <defs>
            <linearGradient id="sweep" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#38bdf8" stopOpacity="0" />
              <stop offset="0.55" stopColor="#b98aff" stopOpacity="0.38" />
              <stop offset="1" stopColor="#38bdf8" stopOpacity="0.5" />
            </linearGradient>
          </defs>
          <path d="M470 960 C 640 560 930 470 1230 330 C 1340 280 1420 190 1470 70" stroke="url(#sweep)" strokeWidth="2" />
          <path d="M520 980 C 700 600 960 520 1260 400 C 1370 355 1440 270 1490 170" stroke="url(#sweep)" strokeWidth="1" opacity="0.5" />
        </svg>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-space" />
      </div>

      <div className="container-x !px-6 lg:!px-8 relative grid items-center gap-12 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:gap-12">
        <div className="contents text-center lg:block lg:text-left">

          <h1 className="order-1 lg:mt-7 text-[clamp(2rem,9.4vw,3.6rem)] leading-[1.02] font-bold tracking-[-0.035em] lg:text-[clamp(3.4rem,5vw,4.8rem)]">
            <span className="block text-ink">Say hi.</span>
            <span className="text-gradient block pb-[0.12em]">She’s right here.</span>
            <span className="sr-only"> An AI companion you can video-call, in English, Hindi, Hinglish and Spanish.</span>
          </h1>

          <p className="mx-auto mt-6 hidden max-w-[26ch] text-[18px] leading-[1.5] text-ink-2 lg:mx-0 lg:block lg:text-[21px]">
            A face-to-face call with an AI companion, right in your browser.
          </p>

          <div className="order-3 flex flex-col items-center gap-2.5 lg:mt-9 lg:items-start">
            <a href={callLink(HERO_FACE)} data-cta="hero" className="btn btn-primary ring-cta h-[54px] w-full max-w-[420px] px-10 text-[18px] font-semibold lg:h-[64px] lg:w-auto">
              Start your free call <Phone size={20} />
            </a>
            <p className="text-[13px] text-ink-3 lg:hidden">{site.freeMinutes} free minutes a day · no sign-up</p>
            <MinutesStat className="mt-2 text-center lg:mt-3 lg:text-left" />
          </div>

          <ul className="mt-12 hidden flex-col items-center gap-4 text-[14px] text-ink-2 lg:flex lg:flex-row lg:flex-wrap lg:gap-y-3 lg:justify-start">
            {FEATURES.map(({ Icon, label }, i) => (
              <li key={label} className={`flex items-center gap-2 lg:px-4 lg:first:pl-0 lg:whitespace-nowrap ${i > 0 ? 'lg:border-l lg:border-white/15' : ''}`}>
                <Icon size={18} strokeWidth={1.4} className="shrink-0 text-ink-3" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Ambient loop of a call with Aiko. Tapping it starts the call (same link as the button), so the picture is never a dead end. */}
        <a
          href={callLink(HERO_FACE)}
          aria-label="Start a free video call with Aiko, the BwithU companion."
          tabIndex={-1}
          className="relative order-2 mx-auto aspect-[4/5] h-[calc(100svh-376px)] min-h-[240px] max-w-full select-none overflow-hidden lg:h-auto lg:w-full lg:max-w-none lg:aspect-[15/16] select-none overflow-hidden rounded-[clamp(28px,3.4vw,48px)] bg-space-2 shadow-[0_0_0_1px_rgb(245_247_255/0.16),inset_0_1px_0_rgb(255_255_255/0.28),0_60px_120px_-30px_rgb(0_0_0/0.9),0_0_90px_-20px_rgb(155_77_255/0.35)] lg:max-w-none"
        >
          <Clip name="aiko-call" reduce={reduce} className="absolute inset-0 h-full w-full object-cover" />
          {/* Frosted inner edge */}
          <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_6px_rgb(255_255_255/0.05),inset_0_0_40px_rgb(255_255_255/0.04)]" />

          <div className="absolute inset-x-[4%] top-[4%] flex items-start justify-between">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/30 py-2 pl-3.5 pr-3.5 text-[clamp(13px,1.4vw,18px)] font-semibold text-ink backdrop-blur-md">
              <span className="live-dot relative h-2.5 w-2.5 rounded-full bg-[#4ade80] shadow-[0_0_8px_#4ade80]" />
              Aiko
              <span className="voice-wave flex h-4 items-center gap-[2px]" aria-hidden>
                {[0, 1, 2, 3, 4].map((b) => (
                  <i key={b} style={{ animationDelay: `${b * 0.14}s` }} className="block w-[2px] rounded-full bg-cyan-soft" />
                ))}
              </span>
            </span>
            <span className="flex gap-3">
              <Glass size="h-[clamp(34px,3.6vw,50px)] w-[clamp(34px,3.6vw,50px)]"><MoreHorizontal size={20} /></Glass>
              <Glass size="h-[clamp(34px,3.6vw,50px)] w-[clamp(34px,3.6vw,50px)]"><Maximize2 size={17} /></Glass>
            </span>
          </div>

          <div className="absolute left-[4%] top-[17%] w-[30%] lg:w-[22%]">
            <div className="relative aspect-[9/10] overflow-hidden rounded-[clamp(12px,1.6vw,22px)] border border-white/20 shadow-[0_10px_30px_-8px_rgb(0_0_0/0.6)]">
              <Clip name="you-call" reduce={reduce} className="h-full w-full object-cover" />
              <span className="absolute left-1/2 top-[7%] -translate-x-1/2 rounded-full bg-black/40 px-2.5 py-0.5 text-[clamp(10px,1.1vw,14px)] font-semibold text-ink backdrop-blur-md">You</span>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-[4.5%] flex justify-center gap-[2.6%]">
            <Glass><Mic size={22} /></Glass>
            <Glass><Video size={22} /></Glass>
            <Glass><MoreHorizontal size={22} /></Glass>
            <Glass tone="!border-white/20 !bg-[#e5484d]"><Phone size={22} className="rotate-[135deg]" fill="currentColor" /></Glass>
          </div>
        </a>
      </div>
    </section>
  )
}
