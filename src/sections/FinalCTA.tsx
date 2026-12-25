import { ArrowRight } from 'lucide-react'
import { PileStage } from '../components/CompanionPile/PileStage'
import { Reveal } from '../components/Reveal'
import { FACES } from '../lib/companions'
import { callLink, site } from '../lib/site'

export function FinalCTA({ faceId }: { faceId: string }) {
  const face = FACES.find((f) => f.id === faceId) ?? FACES[0]
  return (
    <section className="relative py-20 sm:py-28">
      <div className="container-x">
        {/* The card is not inside Reveal: a transformed parent would throw off the pile's pointer maths. */}
        <div className="relative overflow-hidden rounded-[36px] border border-line-2 bg-space-2 text-center">
          <div aria-hidden className="glow-aurora pointer-events-none absolute top-[-40%] left-1/2 h-[120%] w-[80%] -translate-x-1/2 opacity-60" />
          <Reveal className="relative px-6 pt-16 sm:pt-24">
            <h2 className="mx-auto max-w-3xl text-[clamp(2.3rem,6vw,4.25rem)] leading-[1.04] font-semibold tracking-[-0.03em]">She’s ready when you are.</h2>
            <a href={callLink(face.id)} className="btn btn-primary mt-10 h-[60px] w-full max-w-[320px] px-9 text-[17px] font-semibold sm:w-auto">
              Start free call <ArrowRight size={19} />
            </a>
            <p className="mt-5 text-[14px] text-ink-3">{site.freeMinutes} free minutes a day · No sign-up</p>
          </Reveal>
          {/* Inset from the card so photos never meet its rounded corners. */}
          <PileStage className="relative mx-3 mt-4 mb-3 h-[360px] sm:h-[420px]" />
        </div>
      </div>
    </section>
  )
}
