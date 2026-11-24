/**
 * Interfaz común de los motores de reproducción (YouTube / Spotify).
 * El store del reproductor solo habla con esto; cada motor envuelve su iframe.
 */
export interface EngineEvents {
  onReady: () => void
  onPlaying: () => void
  onPaused: () => void
  onEnded: () => void
  onTime: (position: number, duration: number) => void
  onError: (message: string) => void
}

export interface PlayerEngine {
  /** Carga y reproduce (si autoplay) un elemento: id de vídeo o URI de Spotify */
  load: (id: string, autoplay: boolean) => void
  play: () => void
  pause: () => void
  seek: (seconds: number) => void
  destroy: () => void
}

/** Carga un <script> externo una sola vez. */
const loaded = new Map<string, Promise<void>>()
export function loadScript(src: string): Promise<void> {
  if (!loaded.has(src)) {
    loaded.set(
      src,
      new Promise((resolve, reject) => {
        const s = document.createElement('script')
        s.src = src
        s.async = true
        s.onload = () => resolve()
        s.onerror = () => {
          loaded.delete(src)
          reject(new Error(`No se pudo cargar ${src}`))
        }
        document.head.appendChild(s)
      }),
    )
  }
  return loaded.get(src)!
}
