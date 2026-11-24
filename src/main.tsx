import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import App from './App'
import './styles.css'

// Las animaciones terminan a su hora aunque el dispositivo vaya a pocos FPS
// (por defecto GSAP las "estira" cuando hay tirones).
gsap.ticker.lagSmoothing(0)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
