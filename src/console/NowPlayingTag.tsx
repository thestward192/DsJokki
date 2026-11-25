import { Html } from '@react-three/drei'
import { copy } from '../data/copy'
import { songs } from '../data/songs'
import { useConsoleStore } from '../store/useConsoleStore'
import { useOsStore } from '../store/useOsStore'
import { usePlayerStore } from '../store/usePlayerStore'
import { POCKET } from './dims'

/**
 * "Ahora suena" persistente en la habitación (DESIGN §6.6): etiqueta
 * flotante sobre la consola cerrada con el título y un ecualizador.
 * Clic → reabre la consola directamente en el reproductor.
 */
export function NowPlayingTag() {
  const consoleState = useConsoleStore((s) => s.state)
  const current = usePlayerStore((s) => s.current)
  const status = usePlayerStore((s) => s.status)
  const openPlayer = useOsStore((s) => s.openPlayer)

  if (consoleState !== 'closed' || current === null || status === 'idle') return null

  return (
    <Html position={[POCKET.position.x, POCKET.position.y + 0.22, POCKET.position.z]} center zIndexRange={[30, 0]}>
      <button className="now-playing-tag" onClick={openPlayer} aria-label={`${copy.player.nowPlaying}: ${songs[current].title}. ${copy.player.reopenLong}`}>
        <span className={`eq${status === 'playing' ? ' is-on' : ''}`} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="now-playing-tag__text">{songs[current].title}</span>
      </button>
    </Html>
  )
}
