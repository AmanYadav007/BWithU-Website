import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import './index.css'
import App from './App'
import { startWarmup } from './lib/warmup'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)

// Old #about links go to the About page.
if (location.hash === '#about' || location.hash === '#founder') location.replace('/about/')

startWarmup()
