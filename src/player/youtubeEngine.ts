import { loadScript, type EngineEvents, type PlayerEngine } from './types'

/* Tipos mínimos de la YouTube IFrame Player API (sin instalar @types). */
interface YTPlayer {
  loadVideoById: (id: string) => void
  cueVideoById: (id: string) => void
  playVideo: () => void
  pauseVideo: () => void
  seekTo: (s: number, allowSeekAhead: boolean) => void
  getCurrentTime: () => number
  getDuration: () => number
  destroy: () => void
}
interface YTNamespace {
  Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer
  PlayerState: { ENDED: 0; PLAYING: 1; PAUSED: 2; BUFFERING: 3; CUED: 5 }
}
declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

let apiReady: Promise<YTNamespace> | null = null
function loadYouTubeApi(): Promise<YTNamespace> {
  if (!apiReady) {
    apiReady = new Promise((resolve, reject) => {
      if (window.YT?.Player) return resolve(window.YT)
      const prev = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => {
        prev?.()
        resolve(window.YT!)
      }
      loadScript('https://www.youtube.com/iframe_api').catch((e) => {
        apiReady = null
        reject(e)
      })
    })
  }
  return apiReady
}

const ERRORS: Record<number, string> = {
  2: 'ID de vídeo no válido',
  5: 'Error del reproductor HTML5',
  100: 'Vídeo no encontrado o privado',
  101: 'El vídeo no permite reproducirse fuera de YouTube',
  150: 'El vídeo no permite reproducirse fuera de YouTube',
}

/**
 * Motor YouTube (DESIGN §8.2): IFrame Player API sobre youtube-nocookie.com.
 * Sin controles de YouTube (los ponemos nosotros), pero el reproductor queda
 * siempre visible y con su marca.
 */
export function createYouTubeEngine(container: HTMLElement, events: EngineEvents): PlayerEngine {
  let player: YTPlayer | null = null
  let ready = false
  let pending: { id: string; autoplay: boolean } | null = null
  let poll = 0
  let destroyed = false

  const startPolling = () => {
    window.clearInterval(poll)
    poll = window.setInterval(() => {
      if (!player) return
      events.onTime(player.getCurrentTime() || 0, player.getDuration() || 0)
    }, 250)
  }

  const mount = document.createElement('div')
  container.appendChild(mount)

  loadYouTubeApi()
    .then((YT) => {
      if (destroyed) return
      player = new YT.Player(mount, {
        host: 'https://www.youtube-nocookie.com',
        width: '100%',
        height: '100%',
        playerVars: { playsinline: 1, controls: 0, rel: 0, iv_load_policy: 3, disablekb: 1, fs: 0 },
        events: {
          onReady: () => {
            ready = true
            events.onReady()
            startPolling()
            if (pending) {
              const p = pending
              pending = null
              if (p.autoplay) player!.loadVideoById(p.id)
              else player!.cueVideoById(p.id)
            }
          },
          onStateChange: (e: { data: number }) => {
            if (e.data === YT.PlayerState.PLAYING) events.onPlaying()
            else if (e.data === YT.PlayerState.PAUSED) events.onPaused()
            else if (e.data === YT.PlayerState.ENDED) events.onEnded()
          },
          onError: (e: { data: number }) => events.onError(ERRORS[e.data] ?? `Error de YouTube (${e.data})`),
        },
      })
    })
    .catch(() => events.onError('No se pudo cargar YouTube. ¿Sin conexión o con bloqueador?'))

  return {
    load: (id, autoplay) => {
      if (!ready || !player) {
        pending = { id, autoplay }
        return
      }
      if (autoplay) player.loadVideoById(id)
      else player.cueVideoById(id)
    },
    play: () => player?.playVideo(),
    pause: () => player?.pauseVideo(),
    seek: (s) => player?.seekTo(s, true),
    destroy: () => {
      destroyed = true
      window.clearInterval(poll)
      try {
        player?.destroy()
      } catch {
        /* ya destruido */
      }
      container.innerHTML = ''
    },
  }
}
