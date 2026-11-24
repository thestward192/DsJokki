import { useEffect, useState, type PointerEvent } from 'react'
import { consoleInput, type ConsoleButton } from '../console/input'
import { useAppStore } from '../store/useAppStore'
import { useConsoleStore } from '../store/useConsoleStore'
import { CONSOLE_COLORS, useSettingsStore } from '../store/useSettingsStore'
import { BottomScreen } from './os/BottomScreen'
import { TopScreen } from './os/TopScreen'

const UI_W = 320
const UI_H = 240
// Alto fijo de todo lo que no son pantallas: márgenes, bordes, bisagra y botones
const CHROME_H = 330

/**
 * Consola abierta en celular (DESIGN §7 alternativa + §9.2): capa HTML 2D a
 * pantalla completa con el marco de la consola. Las dos pantallas una sobre
 * otra y botones táctiles grandes (≥ 44 px). Evita los iframes dentro de
 * transformaciones 3D, que fallan en iOS. La animación 3D de apertura se ve
 * antes; esta capa aparece al terminar el arranque.
 */
export function MobileConsole() {
  const isMobile = useAppStore((s) => s.isMobile)
  const state = useConsoleStore((s) => s.state)
  const color = useSettingsStore((s) => CONSOLE_COLORS[s.consoleColor].color)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const fit = () => {
      const w = (window.innerWidth - 40) / UI_W
      const h = (window.innerHeight - CHROME_H) / (UI_H * 2)
      setScale(Math.max(0.5, Math.min(w, h, 1.6)))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  if (!isMobile || state !== 'on') return null

  const press = (b: ConsoleButton) => (e: PointerEvent) => {
    e.preventDefault()
    consoleInput.press(b)
  }

  const screen = { width: UI_W * scale, height: UI_H * scale }
  const inner = { transform: `scale(${scale})`, transformOrigin: 'top left' }

  return (
    <div className="mobile-console" style={{ ['--shell' as string]: color }}>
      <div className="mobile-console__body">
        <div className="mobile-console__ears" aria-hidden="true" />
        <div className="mobile-console__screen" style={screen}>
          <div style={inner}>
            <TopScreen />
          </div>
        </div>
        <div className="mobile-console__hinge" aria-hidden="true" />
        <div className="mobile-console__screen" style={screen}>
          <div style={inner}>
            <BottomScreen />
          </div>
        </div>

        <div className="mobile-console__controls">
          <div className="mobile-dpad" role="group" aria-label="Cruceta">
            <button className="mobile-dpad__up" aria-label="Arriba" onPointerDown={press('up')} />
            <button className="mobile-dpad__left" aria-label="Izquierda" onPointerDown={press('left')} />
            <span className="mobile-dpad__center" aria-hidden="true" />
            <button className="mobile-dpad__right" aria-label="Derecha" onPointerDown={press('right')} />
            <button className="mobile-dpad__down" aria-label="Abajo" onPointerDown={press('down')} />
          </div>
          <div className="mobile-small">
            <button onPointerDown={press('SELECT')}>SELECT</button>
            <button onPointerDown={press('START')}>START</button>
          </div>
          <div className="mobile-ab">
            <button className="mobile-ab__b" aria-label="Botón B (volver)" onPointerDown={press('B')}>
              B
            </button>
            <button className="mobile-ab__a" aria-label="Botón A (aceptar)" onPointerDown={press('A')}>
              A
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
