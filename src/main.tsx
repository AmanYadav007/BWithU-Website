import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import './index.css'
import App from './App'
import About from './pages/About'
import { startWarmup } from './lib/warmup'

// /about/ is its own prerendered page (dist/about/index.html) that loads this same bundle.
const isAbout = /^\/about\/?$/.test(location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      {isAbout ? <About /> : <App />}
    </MotionConfig>
  </StrictMode>,
)

// Old #about links go to the About page.
if (location.hash === '#about' || location.hash === '#founder') location.replace('/about/')

startWarmup()
