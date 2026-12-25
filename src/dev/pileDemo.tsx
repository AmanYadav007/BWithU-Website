// Dev only: open /pile-demo.html on `npm run dev`. Not part of the production build.
import { StrictMode, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import CompanionPile, { type CompanionPileHandle } from '../components/CompanionPile/CompanionPile'
import { PILE_COMPANIONS } from '../components/CompanionPile/pileCompanions'
import '../index.css'

function Demo() {
  const pile = useRef<CompanionPileHandle>(null)
  return (
    <main className="container-x py-10">
      <div className="mb-4 flex gap-3">
        <button type="button" className="btn btn-ghost h-11 px-5" onClick={() => pile.current?.replay()}>Replay</button>
        <button type="button" className="btn btn-ghost h-11 px-5" onClick={() => pile.current?.shake()}>Shake</button>
      </div>
      <div className="h-[520px]">
        <CompanionPile ref={pile} items={PILE_COMPANIONS} backgroundColor="var(--space)" />
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><Demo /></StrictMode>)
