import { loadScript, type EngineEvents, type PlayerEngine } from './types'

/* Tipos mínimos del Spotify iFrame API (sin instalar @types). */
interface SpotifyController {
  loadUri: (uri: string) => void
  play: () => void
  pause: () => void
  resume: () => void
  seek: (seconds: number) => void
  destroy: () => void
  addListener: (event: string, cb: (e: { data: Record<string, unknown> }) => void) => void
}
interface SpotifyIFrameAPI {
  createController: (el: HTMLElement, opts: { uri: string; width?: string | number; height?: string | number }, cb: (c: SpotifyController) => void) => void
}
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIFrameAPI) => void
    __spotifyIframeApi?: SpotifyIFrameAPI
  }
}

let apiReady: Promise<SpotifyIFrameAPI> | null = null
function loadSpotifyApi(): Promise<SpotifyIFrameAPI> {
  if (!apiReady) {
    apiReady = new Promise((resolve, reject) => {
      if (window.__spotifyIframeApi) return resolve(window.__spotifyIframeApi)
      window.onSpotifyIframeApiReady = (api) => {
        window.__spotifyIframeApi = api
        resolve(api)
      }
      loadScript('https://open.spotify.com/embed/iframe-api/v1').catch((e) => {
        apiReady = null
        reject(e)
      })
    })
  }
  return apiReady
}

/**
 * Motor Spotify (DESIGN §8.3): Embed iFrame API. Permite cargar, play/pausa,
 * buscar y saber posición/duración. Sin sesión iniciada Spotify solo da una
 * vista previa (se avisa en la interfaz).
 */
export function createSpotifyEngine(container: HTMLElement, events: EngineEvents): PlayerEngine {
  let controller: SpotifyController | null = null
  let pending: { uri: string; autoplay: boolean } | null = null
  let destroyed = false
  let creating = false
  let lastPaused = true
  let started = false
  let endedFired = false

  const mount = document.createElement('div')
  container.appendChild(mount)

  const create = (uri: string, autoplay: boolean) =>
    loadSpotifyApi()
      .then((api) => {
        if (destroyed) return
        api.createController(mount, { uri, width: '100%', height: '100%' }, (c) => {
          controller = c
          c.addListener('ready', () => {
            events.onReady()
            if (autoplay) c.play()
            if (pending) {
              const p = pending
              pending = null
              c.loadUri(p.uri)
              if (p.autoplay) c.play()
            }
          })
          c.addListener('playback_update', (e) => {
            const d = e.data as { isPaused: boolean; isBuffering: boolean; position: number; duration: number }
            const pos = d.position / 1000
            const dur = d.duration / 1000
            events.onTime(pos, dur)
            if (d.isPaused !== lastPaused) {
              lastPaused = d.isPaused
              if (d.isPaused) events.onPaused()
              else {
                started = true
                endedFired = false
                events.onPlaying()
              }
            }
            // Spotify no avisa del final: lo detectamos al llegar al final y pausarse
            if (started && d.isPaused && dur > 0 && pos >= dur - 0.6 && !endedFired) {
              endedFired = true
              events.onEnded()
            }
          })
        })
      })
      .catch(() => events.onError('No se pudo cargar Spotify. ¿Sin conexión o con bloqueador?'))

  return {
    load: (uri, autoplay) => {
      started = false
      endedFired = false
      if (controller) {
        controller.loadUri(uri)
        if (autoplay) controller.play()
      } else if (!creating) {
        // El controlador se crea con la primera URI
        creating = true
        void create(uri, autoplay)
      } else {
        // Aún creándose: se carga en cuanto esté listo
        pending = { uri, autoplay }
      }
    },
    play: () => controller?.resume(),
    pause: () => controller?.pause(),
    seek: (s) => controller?.seek(s),
    destroy: () => {
      destroyed = true
      try {
        controller?.destroy()
      } catch {
        /* ya destruido */
      }
      container.innerHTML = ''
    },
  }
}
