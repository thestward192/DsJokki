import { create } from 'zustand'
import { songAvailableOn, songs, type Platform } from '../data/songs'
import { createSpotifyEngine } from '../player/spotifyEngine'
import type { EngineEvents, PlayerEngine } from '../player/types'
import { createYouTubeEngine } from '../player/youtubeEngine'

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error'

/** Contenedores DOM persistentes donde viven los iframes (los registra PlayerHost). */
export const playerDom: { youtube: HTMLElement | null; spotify: HTMLElement | null } = { youtube: null, spotify: null }

interface PlayerState {
  /** Índice en `songs` de la canción actual (null = nada cargado) */
  current: number | null
  platform: Platform | null
  status: PlayerStatus
  position: number
  duration: number
  /** Marca de tiempo (performance.now) del último dato de posición: para interpolar */
  stampedAt: number
  error: string | null

  /** Reproduce una canción. Devuelve false si no tiene ID en esa plataforma. */
  playSong: (index: number, platform: Platform) => boolean
  /** Disco completo desde la primera canción disponible. */
  playAlbum: (platform: Platform) => boolean
  toggle: () => void
  pause: () => void
  next: () => void
  prev: () => void
  seek: (seconds: number) => void
  seekBy: (delta: number) => void
}

let engine: PlayerEngine | null = null
let enginePlatform: Platform | null = null

/** Siguiente/anterior canción con ID en la plataforma (orden del disco). */
function findSong(from: number, dir: 1 | -1, platform: Platform): number | null {
  for (let i = from + dir; i >= 0 && i < songs.length; i += dir) {
    if (songAvailableOn(songs[i], platform)) return i
  }
  return null
}

const mediaId = (index: number, platform: Platform) => {
  const s = songs[index]
  return platform === 'youtube' ? s.youtubeId : s.spotifyUri
}

export const usePlayerStore = create<PlayerState>((set, get) => {
  const events: EngineEvents = {
    onReady: () => {},
    onPlaying: () => set({ status: 'playing', error: null, stampedAt: performance.now() }),
    onPaused: () => set({ status: 'paused' }),
    onEnded: () => {
      // Al terminar una canción pasa a la siguiente (DESIGN §12)
      const { current, platform } = get()
      const next = current !== null && platform ? findSong(current, 1, platform) : null
      if (next !== null && platform) get().playSong(next, platform)
      else set({ status: 'ended' })
    },
    onTime: (position, duration) => set({ position, duration, stampedAt: performance.now() }),
    onError: (message) => set({ status: 'error', error: message }),
  }

  const ensureEngine = (platform: Platform): PlayerEngine | null => {
    if (engine && enginePlatform === platform) return engine
    engine?.destroy()
    engine = null
    const host = playerDom[platform]
    if (!host) return null
    engine = platform === 'youtube' ? createYouTubeEngine(host, events) : createSpotifyEngine(host, events)
    enginePlatform = platform
    return engine
  }

  return {
    current: null,
    platform: null,
    status: 'idle',
    position: 0,
    duration: 0,
    stampedAt: 0,
    error: null,

    playSong: (index, platform) => {
      if (!songAvailableOn(songs[index], platform)) return false
      const e = ensureEngine(platform)
      if (!e) return false
      set({ current: index, platform, status: 'loading', position: 0, duration: 0, error: null, stampedAt: performance.now() })
      e.load(mediaId(index, platform), true)
      return true
    },

    playAlbum: (platform) => {
      const first = findSong(-1, 1, platform)
      return first !== null && get().playSong(first, platform)
    },

    toggle: () => {
      const { status } = get()
      if (!engine) return
      if (status === 'playing' || status === 'loading') engine.pause()
      else if (status === 'ended') {
        const { platform } = get()
        if (platform) get().playAlbum(platform)
      } else engine.play()
    },

    pause: () => engine?.pause(),

    next: () => {
      const { current, platform } = get()
      if (current === null || !platform) return
      const n = findSong(current, 1, platform)
      if (n !== null) get().playSong(n, platform)
    },

    prev: () => {
      const { current, platform, position } = get()
      if (current === null || !platform) return
      // Como en cualquier reproductor: si ya lleva >3 s, vuelve al principio
      if (position > 3) return get().seek(0)
      const p = findSong(current, -1, platform)
      if (p !== null) get().playSong(p, platform)
      else get().seek(0)
    },

    seek: (seconds) => {
      engine?.seek(Math.max(0, seconds))
      set({ position: Math.max(0, seconds), stampedAt: performance.now() })
    },

    seekBy: (delta) => {
      const { position, duration } = get()
      get().seek(Math.min(duration || Infinity, position + delta))
    },
  }
})

/** Posición interpolada entre actualizaciones (para el reloj de pulsos). */
export function livePosition(): number {
  const s = usePlayerStore.getState()
  if (s.status !== 'playing') return s.position
  return s.position + (performance.now() - s.stampedAt) / 1000
}

export const formatTime = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0
  const m = Math.floor(s / 60)
  const r = Math.floor(s % 60)
  return `${m}:${String(r).padStart(2, '0')}`
}
