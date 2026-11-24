import { copy } from '../../../data/copy'
import { HOME_APPS, useOsStore } from '../../../store/useOsStore'
import { Typewriter } from '../Dialog'
import { PixelIcon } from '../PixelIcon'

/** Pantalla de inicio de JOKKI OS: cuadrícula 3×3 + caja con la descripción. */
export function HomeView() {
  const homeIndex = useOsStore((s) => s.homeIndex)
  const secretUnlocked = useOsStore((s) => s.secretUnlocked)
  const pointerSelect = useOsStore((s) => s.pointerSelect)
  const selected = HOME_APPS[homeIndex]

  return (
    <div className="os-home">
      <div className="os-grid" role="menu" aria-label="Aplicaciones">
        {HOME_APPS.map((app, i) => {
          const locked = app === 'secreto' && !secretUnlocked
          return (
            <button
              key={app}
              role="menuitem"
              className={`os-tile${i === homeIndex ? ' is-selected' : ''}`}
              aria-current={i === homeIndex}
              onClick={() => pointerSelect(i)}
            >
              <PixelIcon name={app === 'secreto' && !locked ? 'gato' : app} size={26} />
              <span className="os-tile__label">{copy.apps[app].label}</span>
              {locked && <span className="sr-only">(bloqueada)</span>}
            </button>
          )
        })}
      </div>
      <div className="os-hintbox" aria-live="polite">
        <Typewriter key={selected + String(secretUnlocked)} text={selected === 'secreto' && secretUnlocked ? copy.secret.teaser : copy.apps[selected].hint} speed={18} />
      </div>
    </div>
  )
}
