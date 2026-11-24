import { create } from 'zustand'
import { palette } from '../data/palette'

/** Colores de carcasa disponibles en AJUSTES (DESIGN §6.6). */
export const CONSOLE_COLORS = {
  plata: { label: 'Plata', color: '#d6dae0' },
  azul: { label: 'Azul noche', color: '#33479e' },
  naranja: { label: 'Naranja', color: palette.orange },
  rosa: { label: 'Rosa neón', color: palette.neonPink },
  blanco: { label: 'Blanco', color: palette.white },
} as const

export type ConsoleColor = keyof typeof CONSOLE_COLORS

const KEY = 'jokki.settings'

interface Persisted {
  consoleColor: ConsoleColor
  sfx: boolean
}

const DEFAULTS: Persisted = { consoleColor: 'plata', sfx: true }

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULTS
    const data = JSON.parse(raw) as Partial<Persisted>
    return {
      consoleColor: data.consoleColor && data.consoleColor in CONSOLE_COLORS ? data.consoleColor : DEFAULTS.consoleColor,
      sfx: typeof data.sfx === 'boolean' ? data.sfx : DEFAULTS.sfx,
    }
  } catch {
    return DEFAULTS
  }
}

function save(p: Persisted) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* sin almacenamiento: los ajustes duran solo esta visita */
  }
}

interface SettingsState extends Persisted {
  setConsoleColor: (c: ConsoleColor) => void
  setSfx: (on: boolean) => void
}

/**
 * Ajustes del usuario que se recuerdan entre visitas. La app AJUSTES (fase 4)
 * añadirá aquí el resto: texto sin píxeles, tamaño, contraste, movimiento.
 */
export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...load(),
  setConsoleColor: (consoleColor) => {
    set({ consoleColor })
    save({ consoleColor, sfx: get().sfx })
  },
  setSfx: (sfx) => {
    set({ sfx })
    save({ consoleColor: get().consoleColor, sfx })
  },
}))
