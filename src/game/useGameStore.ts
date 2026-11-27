import { create } from 'zustand'

export type GameStatus = 'intro' | 'playing' | 'paused' | 'gameover' | 'won'

/**
 * Lo que la interfaz (pantalla de abajo, pantalla completa) necesita saber
 * del juego. El motor solo escribe aquí cuando algo CAMBIA (no en cada
 * frame), para no re-renderizar React 60 veces por segundo.
 */
interface GameHud {
  status: GameStatus
  level: string
  hearts: number
  maxHearts: number
  notes: number
  totalNotes: number
  /** Segundos enteros */
  time: number
  best: { time: number; notes: number } | null
  /** Pantalla completa abierta */
  fullscreen: boolean
  setFullscreen: (v: boolean) => void
}

export const useGameStore = create<GameHud>((set) => ({
  status: 'intro',
  level: '',
  hearts: 3,
  maxHearts: 3,
  notes: 0,
  totalNotes: 7,
  time: 0,
  best: null,
  fullscreen: false,
  setFullscreen: (v) => set({ fullscreen: v }),
}))

const BEST_KEY = 'jokki.game.l1'

export function loadBest(): GameHud['best'] {
  try {
    const raw = localStorage.getItem(BEST_KEY)
    return raw ? (JSON.parse(raw) as GameHud['best']) : null
  } catch {
    return null
  }
}

export function saveBest(time: number, notes: number) {
  const prev = loadBest()
  // Mejor = más notas; a igualdad, menos tiempo
  const better = !prev || notes > prev.notes || (notes === prev.notes && time < prev.time)
  const best = better ? { time, notes } : prev
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify(best))
  } catch {
    /* sin almacenamiento */
  }
  return best
}

export const formatClock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`
