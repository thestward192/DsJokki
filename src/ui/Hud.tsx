import { useEffect, useRef, useState } from 'react'
import { isAvailable } from '../data/songs'
import { SHOP_URL, socials } from '../data/links'
import { currentQualityOption } from '../store/useOsStore'
import { useAppStore, type Quality } from '../store/useAppStore'
import { useConsoleStore } from '../store/useConsoleStore'
import { useRoomStore } from '../store/useRoomStore'
import { useSettingsStore } from '../store/useSettingsStore'
import { PixelIcon } from './os/PixelIcon'

/** Abreviaturas en vez de logos de marcas (DESIGN §3.5: sin logos de terceros). */
const SHORT: Record<string, string> = { instagram: 'IG', tiktok: 'TT', x: 'X', youtube: 'YT', spotify: 'SP', twitch: 'TW' }
const QUALITY_OPTIONS: (Quality | 'auto')[] = ['auto', 'alta', 'media', 'baja']

/**
 * Elementos fijos sobre el canvas (DESIGN §10), con el estilo pixel:
 *  - arriba a la izquierda: SHOP
 *  - arriba a la derecha: redes
 *  - abajo a la derecha: silencio del sonido ambiente y opciones
 * Son HTML normal: se usan con teclado (Tab) y lector de pantalla.
 */
export function Hud({ onSimple }: { onSimple: () => void }) {
  const isMobile = useAppStore((s) => s.isMobile)
  const consoleOn = useConsoleStore((s) => s.state === 'on')
  const ambient = useSettingsStore((s) => s.ambient)
  const set = useSettingsStore((s) => s.set)
  const say = useRoomStore((s) => s.say)
  const [optionsOpen, setOptionsOpen] = useState(false)
  // En pantallas estrechas las redes van plegadas tras un botón "REDES"
  const [socialOpen, setSocialOpen] = useState(false)

  // En celular con la consola abierta, la esquina inferior es de los botones A/B
  const hideBottom = isMobile && consoleOn

  return (
    <>
      <nav className={`hud hud--top-left${consoleOn ? ' hud--console-on' : ''}`} aria-label="Tienda">
        <a className="hud-btn hud-btn--shop" href={SHOP_URL} target="_blank" rel="noopener noreferrer">
          <PixelIcon name="tienda" size={18} />
          <span>SHOP</span>
        </a>
      </nav>

      <nav className={`hud hud--top-right${socialOpen ? ' is-open' : ''}${consoleOn ? ' hud--console-on' : ''}`} aria-label="Redes sociales">
        <button className="hud-btn hud-btn--social-toggle" aria-expanded={socialOpen} onClick={() => setSocialOpen((o) => !o)}>
          REDES {socialOpen ? '▴' : '▾'}
        </button>
        {socials.map((s) =>
          isAvailable(s.url) ? (
            <a key={s.id} className="hud-btn hud-btn--social" href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (${s.handle})`} title={s.label}>
              {SHORT[s.id]}
            </a>
          ) : (
            <button key={s.id} className="hud-btn hud-btn--social is-soon" aria-label={`${s.label}: próximamente`} title={`${s.label}: próximamente`} onClick={() => say(`${s.label}: ¡próximamente!`)}>
              {SHORT[s.id]}
            </button>
          ),
        )}
      </nav>

      {!consoleOn && (
        <div className="hud hud--bottom-left">
          {/* §9.5: botón visible de "Ver versión simple" */}
          <button className="hud-link" onClick={onSimple}>
            Versión simple
          </button>
        </div>
      )}

      {!hideBottom && (
        <div className="hud hud--bottom-right">
          <button
            className="hud-btn"
            aria-pressed={!ambient}
            aria-label={ambient ? 'Silenciar sonido ambiente' : 'Activar sonido ambiente'}
            title={ambient ? 'Silenciar ambiente' : 'Activar ambiente'}
            onClick={() => set('ambient', !ambient)}
          >
            <SpeakerIcon muted={!ambient} />
          </button>
          <button className="hud-btn" aria-expanded={optionsOpen} aria-controls="hud-options" aria-label="Opciones" title="Opciones" onClick={() => setOptionsOpen((o) => !o)}>
            <PixelIcon name="ajustes" size={18} />
          </button>
          {optionsOpen && <OptionsPanel onClose={() => setOptionsOpen(false)} onSimple={onSimple} />}
        </div>
      )}
    </>
  )
}

function OptionsPanel({ onClose, onSimple }: { onClose: () => void; onSimple: () => void }) {
  const forceQuality = useAppStore((s) => s.forceQuality)
  useAppStore((s) => s.quality + String(s.qualityForced)) // re-render al cambiar
  const settings = useSettingsStore()
  const ref = useRef<HTMLDivElement>(null)
  const current = currentQualityOption()

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button, input')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div id="hud-options" className="hud-panel" ref={ref} role="dialog" aria-label="Opciones">
      <p className="hud-panel__title">OPCIONES</p>
      <fieldset className="hud-panel__group">
        <legend>Calidad gráfica</legend>
        <div className="hud-panel__row">
          {QUALITY_OPTIONS.map((q) => (
            <button key={q} aria-pressed={current === q} onClick={() => forceQuality(q === 'auto' ? null : q)}>
              {q.toUpperCase()}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="hud-panel__check">
        <input type="checkbox" checked={settings.ambient} onChange={(e) => settings.set('ambient', e.target.checked)} />
        Sonido ambiente
      </label>
      <label className="hud-panel__check">
        <input type="checkbox" checked={settings.sfx} onChange={(e) => settings.set('sfx', e.target.checked)} />
        Sonidos de la interfaz
      </label>
      <label className="hud-panel__check">
        <input type="checkbox" checked={settings.reduceMotion} onChange={(e) => settings.set('reduceMotion', e.target.checked)} />
        Reducir movimiento
      </label>
      <button className="hud-panel__simple" onClick={onSimple}>
        Ver versión simple
      </button>
      <button className="hud-panel__close" onClick={onClose}>
        CERRAR
      </button>
    </div>
  )
}

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 12 12" width={18} height={18} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="4" width="3" height="4" fill="#F4F7FF" />
      <rect x="4" y="3" width="1" height="6" fill="#F4F7FF" />
      <rect x="5" y="2" width="1" height="8" fill="#F4F7FF" />
      {muted ? (
        <>
          <rect x="8" y="4" width="1" height="1" fill="#E8642C" />
          <rect x="9" y="5" width="1" height="2" fill="#E8642C" />
          <rect x="10" y="4" width="1" height="1" fill="#E8642C" />
          <rect x="8" y="7" width="1" height="1" fill="#E8642C" />
          <rect x="10" y="7" width="1" height="1" fill="#E8642C" />
        </>
      ) : (
        <>
          <rect x="7" y="5" width="1" height="2" fill="#9CC9FF" />
          <rect x="9" y="3" width="1" height="6" fill="#9CC9FF" />
        </>
      )}
    </svg>
  )
}
