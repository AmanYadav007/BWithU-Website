import { useState } from 'react'
import { Background } from './components/Background'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { Companions } from './sections/Companions'
import { FAQ } from './sections/FAQ'
import { FinalCTA } from './sections/FinalCTA'
import { Hero } from './sections/Hero'
import { HowItWorks } from './sections/HowItWorks'

export default function App() {
  const [faceId, setFaceId] = useState('aiko')

  return (
    <>
      <Background />
      <Nav faceId={faceId} />
      <main>
        <Hero onFace={setFaceId} />
        <HowItWorks />
        <Companions />
        <FAQ />
        <FinalCTA faceId={faceId} />
      </main>
      <Footer />
    </>
  )
}
