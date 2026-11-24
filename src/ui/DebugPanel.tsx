import { useEffect, useState } from 'react'
import { useAppStore, type Quality } from '../store/useAppStore'
import { useConsoleStore } from '../store/useConsoleStore'
import { CONSOLE_COLORS, useSettingsStore, type ConsoleColor } from '../store/useSettingsStore'

const LEVELS: Quality[] = ['alta', 'media', 'baja']

/**
 * Panel de depuración: FPS, calidad y color de consola. Solo aparece en desarrollo o con ?debug
 * en la URL. El selector definitivo de calidad irá en Ajustes y en el botón
 * fijo de opciones (fases 4 y 8).
 */
export function DebugPanel() {
  const [visible] = useState(() => import.meta.env.DEV || new URLSearchParams(location.search).has('debug'))
  const quality = useAppStore((s) => s.quality)
  const forced = useAppStore((s) => s.qualityForced)
  const isMobile = useAppStore((s) => s.isMobile)
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const forceQuality = useAppStore((s) => s.forceQuality)
  const consoleColor = useSettingsStore((s) => s.consoleColor)
  const setConsoleColor = useSettingsStore((s) => s.setConsoleColor)
  const consoleOn = useConsoleStore((s) => s.state === 'on')
  const [fps, setFps] = useState(0)

  useEffect(() => {
    if (!visible) return
    let frames = 0
    let last = performance.now()
    let raf = 0
    const loop = (t: number) => {
      frames++
      if (t - last >= 500) {
        setFps(Math.round((frames * 1000) / (t - last)))
        frames = 0
        last = t
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [visible])

  // En celular no tapa los botones táctiles de la consola abierta
  if (!visible || (isMobile && consoleOn)) return null

  return (
    <div className="debug-panel" role="region" aria-label="Depuración">
      <div>
        {fps} FPS · {quality}
        {forced ? ' (fija)' : ' (auto)'}
      </div>
      <div>
        {isMobile ? 'móvil' : 'escritorio'}
        {reducedMotion ? ' · reducir movimiento' : ''}
      </div>
      <div className="debug-panel__row">
        {LEVELS.map((q) => (
          <button key={q} aria-pressed={forced && quality === q} onClick={() => forceQuality(q)}>
            {q}
          </button>
        ))}
        <button aria-pressed={!forced} onClick={() => forceQuality(null)}>
          auto
        </button>
      </div>
      {/* Provisional hasta la app AJUSTES (fase 4) */}
      <div className="debug-panel__row">
        {(Object.keys(CONSOLE_COLORS) as ConsoleColor[]).map((c) => (
          <button key={c} aria-pressed={consoleColor === c} onClick={() => setConsoleColor(c)}>
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}
