import { Html } from '@react-three/drei'
import { useBootStore } from '../store/useBootStore'
import { useConsoleStore } from '../store/useConsoleStore'
import { usePlayerStore } from '../store/usePlayerStore'
import { POCKET } from './dims'

/**
 * Bocadillo flotando justo encima de la consola cerrada, desde que se entra:
 * "▶ ¡Tócame!" con una flechita hacia abajo y un pequeño rebote, para que se
 * vea que la consola se puede pulsar. Clic → enciende la consola.
 * Si suena música, deja el sitio a la etiqueta "Ahora suena" (NowPlayingTag).
 * (Para teclado sigue existiendo el botón accesible de ConsoleOpener.)
 */
export function ConsoleHintTag() {
  const state = useConsoleStore((s) => s.state)
  const open = useConsoleStore((s) => s.open)
  const loaded = useBootStore((s) => s.firstFrame)
  const current = usePlayerStore((s) => s.current)
  const status = usePlayerStore((s) => s.status)

  if (!loaded || state !== 'closed') return null
  if (current !== null && status !== 'idle') return null

  return (
    <Html position={[POCKET.position.x, POCKET.position.y + 0.22, POCKET.position.z]} center zIndexRange={[30, 0]}>
      <button className="console-hint" onClick={open} tabIndex={-1} aria-hidden="true">
        <span className="console-hint__arrow">▶</span> ¡Tócame!
      </button>
    </Html>
  )
}
