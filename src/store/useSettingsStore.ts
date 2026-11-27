import { create } from 'zustand'
import { palette } from '../data/palette'
import type { Platform } from '../data/songs'

/** Colores de carcasa disponibles en AJUSTES (DESIGN §6.6). */
export const CONSOLE_COLORS = {
  plata: { label: 'Plata', color: '#d6dae0' },
  azul: { label: 'Azul noche', color: '#33479e' },
  naranja: { label: 'Naranja', color: palette.orange },
  rosa: { label: 'Rosa neón', color: palette.neonPink },
  blanco: { label: 'Blanco', color: palette.white },
  /** Premio del juego (21 notas): solo aparece en AJUSTES cuando se consigue */
  pamaru: { label: 'Pamaru', color: '#8fd0f5' },
} as const

export type ConsoleColor = keyof typeof CONSOLE_COLORS

const KEY = 'jokki.settings'

/** Ajustes que se recuerdan entre visitas. */
export interface Persisted {
  consoleColor: ConsoleColor
  sfx: boolean
  plainFont: boolean
  largeText: boolean
  highContrast: boolean
  reduceMotion: boolean
  /** Sonido ambiente (lluvia, ciudad, tren) — botón de silencio §10 */
  ambient: boolean
  platform: Platform
}

const DEFAULTS: Persisted = {
  consoleColor: 'plata',
  sfx: true,
  plainFont: false,
  largeText: false,
  highContrast: false,
  reduceMotion: false,
  ambient: true,
  platform: 'youtube', // YouTube es la principal (§8.3)
}

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULTS
    const data = JSON.parse(raw) as Partial<Persisted>
    const bool = (k: keyof Persisted) => (typeof data[k] === 'boolean' ? (data[k] as boolean) : (DEFAULTS[k] as boolean))
    return {
      consoleColor: data.consoleColor && data.consoleColor in CONSOLE_COLORS ? data.consoleColor : DEFAULTS.consoleColor,
      sfx: bool('sfx'),
      plainFont: bool('plainFont'),
      largeText: bool('largeText'),
      highContrast: bool('highContrast'),
      reduceMotion: bool('reduceMotion'),
      ambient: bool('ambient'),
      platform: data.platform === 'spotify' ? 'spotify' : 'youtube',
    }
  } catch {
    return DEFAULTS
  }
}

interface SettingsState extends Persisted {
  set: <K extends keyof Persisted>(key: K, value: Persisted[K]) => void
  setConsoleColor: (c: ConsoleColor) => void
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...load(),
  set: (key, value) => {
    set({ [key]: value } as Partial<Persisted>)
    const { set: _s, setConsoleColor: _c, ...persisted } = get()
    try {
      localStorage.setItem(KEY, JSON.stringify(persisted))
    } catch {
      /* sin almacenamiento: los ajustes duran solo esta visita */
    }
  },
  setConsoleColor: (c) => get().set('consoleColor', c),
}))
