import { useState } from 'react'
import { Background } from './components/Background'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { Companions } from './sections/Companions'
import { FAQ } from './sections/FAQ'
import { FinalCTA } from './sections/FinalCTA'
import { Hero } from './sections/Hero'
import { HowItWorks } from './sections/HowItWorks'
import { Languages } from './sections/Languages'
import { Moments } from './sections/Moments'
import { PrivateByDesign } from './sections/PrivateByDesign'
import { About } from './sections/About'
import { Founder } from './sections/Founder'
import { AlwaysHere } from './sections/AlwaysHere'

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
        <Languages />
        <PrivateByDesign />
        <Moments />
        <AlwaysHere />
        <About />
        <Founder />
        <FAQ />
        <FinalCTA faceId={faceId} />
      </main>
      <Footer />
    </>
  )
}
