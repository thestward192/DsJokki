import { useAppStore } from '../store/useAppStore'
import { useConsoleStore } from '../store/useConsoleStore'
import { usePlayerStore } from '../store/usePlayerStore'
import { useOsStore } from '../store/useOsStore'

/**
 * Dónde se muestra el reproductor en cada momento (decisión "Ahora suena"):
 *  - screen3d: pegado a la pantalla superior de la consola 3D (consola abierta)
 *  - mini:     YouTube con la consola cerrada en escritorio → 240×200 en una esquina
 *              (las políticas de YouTube no permiten audio con el reproductor oculto)
 *  - bar:      Spotify con la consola cerrada → barra compacta
 *  - hidden:   nada que mostrar (o YouTube en celular con la consola cerrada: se pausa)
 */
export type HostMode = 'screen3d' | 'mini' | 'bar' | 'hidden'

/** Tamaño del hueco del vídeo en la pantalla superior (px CSS de la UI 320×240). */
export const VIDEO_W = 320
export const VIDEO_H = 210

export function computeHostMode(): HostMode {
  const { current, status, platform } = usePlayerStore.getState()
  if (current === null || status === 'idle') return 'hidden'
  const consoleOn = useConsoleStore.getState().state === 'on'
  const mobile = useAppStore.getState().isMobile
  // En el JUEGO la pantalla de arriba es del juego: el vídeo pasa a la esquina
  // (en celular no cabe: YouTube se pausa al entrar, ver PlayerHost)
  if (consoleOn && useOsStore.getState().view === 'juego') return platform === 'spotify' ? 'bar' : mobile ? 'hidden' : 'mini'
  if (consoleOn) return 'screen3d'
  if (platform === 'spotify') return 'bar'
  return mobile ? 'hidden' : 'mini'
}
