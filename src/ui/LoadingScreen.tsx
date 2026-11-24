import { useEffect, useRef, useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { bootProgress, useBootStore } from '../store/useBootStore'
import { PixelIcon } from './os/PixelIcon'

const MIN_VISIBLE_MS = 700 // que no sea un parpadeo en conexiones rápidas
const SEGMENTS = 16

/**
 * Pantalla de carga estilo RPG (DESIGN §9.4): "Viajando a Tokio…", barra de
 * progreso pixelada y el gato corriendo. Se va con un fundido cuando la
 * escena ha pintado su primer frame.
 */
export function LoadingScreen() {
  const progress = useBootStore(bootProgress)
  const done = useBootStore((s) => s.firstFrame && s.fontReady)
  const setBoot = useBootStore((s) => s.set)
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const [shown, setShown] = useState(0)
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'gone'>('loading')
  const [frame, setFrame] = useState(0)
  const start = useRef(performance.now())

  // Fuente pixel (si tarda más de 2 s, seguimos con la de reserva)
  useEffect(() => {
    let cancelled = false
    const ready = () => !cancelled && setBoot({ fontReady: true })
    const timeout = window.setTimeout(ready, 2000)
    document.fonts?.load('16px DotGothic16').then(ready, ready)
    return () => {
      cancelled = true
      window.clearTimeout(timeout)
    }
  }, [setBoot])

  // La barra avanza suave hacia el progreso real
  useEffect(() => {
    let raf = 0
    const tick = () => {
      setShown((s) => s + (progress - s) * 0.15)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [progress])

  // Gato corriendo: 2 fotogramas
  useEffect(() => {
    if (reducedMotion) return
    const id = window.setInterval(() => setFrame((f) => 1 - f), 160)
    return () => window.clearInterval(id)
  }, [reducedMotion])

  // Salida: primero fundido ('leaving') y luego se desmonta ('gone').
  // 'phase' no va en las dependencias: si no, el paso a 'leaving' cancelaría
  // el temporizador que lleva a 'gone' y la capa se quedaría en el DOM.
  useEffect(() => {
    if (!done) return
    const wait = Math.max(0, MIN_VISIBLE_MS - (performance.now() - start.current))
    const t1 = window.setTimeout(() => setPhase((p) => (p === 'loading' ? 'leaving' : p)), wait)
    const t2 = window.setTimeout(() => setPhase('gone'), wait + (reducedMotion ? 0 : 500))
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [done, reducedMotion])

  if (phase === 'gone') return null
  const filled = Math.round(Math.min(1, done ? 1 : shown) * SEGMENTS)

  return (
    <div className={`loading${phase === 'leaving' ? ' is-leaving' : ''}`} role="status" aria-live="polite" aria-label="Cargando">
      <div className="loading__box">
        <p className="loading__text">
          Viajando a Tokio<span className="loading__dots" aria-hidden="true">…</span>
        </p>
        <div className="loading__track" aria-hidden="true">
          <div className="loading__cat" style={{ left: `calc(${(filled / SEGMENTS) * 100}% - 14px)` }}>
            <PixelIcon name={frame ? 'catRun2' : 'catRun1'} size={28} />
          </div>
          <div className="loading__bar">
            {Array.from({ length: SEGMENTS }, (_, i) => (
              <span key={i} className={i < filled ? 'is-on' : ''} />
            ))}
          </div>
        </div>
        <p className="loading__hint" lang="ja">
          日本へ
        </p>
        <span className="sr-only">{Math.round(Math.min(1, shown) * 100)} %</span>
      </div>
    </div>
  )
}
