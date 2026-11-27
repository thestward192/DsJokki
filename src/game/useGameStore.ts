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
  /** Nivel actual (0 = nivel 1) y cuántos hay / están desbloqueados */
  levelIndex: number
  levelCount: number
  unlocked: number
  /** Hay un nivel siguiente tras ganar */
  hasNext: boolean
  hearts: number
  maxHearts: number
  notes: number
  totalNotes: number
  /** Segundos enteros */
  time: number
  best: { time: number; notes: number } | null
  /** Récord de notas sumando los 3 niveles y si el premio está desbloqueado */
  allNotes: number
  rewardUnlocked: boolean
  /** El premio se acaba de conseguir en esta partida */
  newReward: boolean
  /** Nivel del jefe */
  isBoss: boolean
  /** Pantalla completa abierta */
  fullscreen: boolean
  setFullscreen: (v: boolean) => void
}

export const useGameStore = create<GameHud>((set) => ({
  status: 'intro',
  level: '',
  levelIndex: 0,
  levelCount: 1,
  unlocked: loadUnlocked(),
  hasNext: false,
  hearts: 3,
  maxHearts: 3,
  notes: 0,
  totalNotes: 7,
  time: 0,
  best: null,
  allNotes: 0,
  rewardUnlocked: false,
  newReward: false,
  isBoss: false,
  fullscreen: false,
  setFullscreen: (v) => set({ fullscreen: v }),
}))

// Récord por nivel (el del nivel 1 conserva su clave de la fase 1)
const bestKey = (level: number) => `jokki.game.l${level + 1}`
const UNLOCK_KEY = 'jokki.game.unlocked'

export function loadUnlocked(): number {
  try {
    return Math.max(1, Number(localStorage.getItem(UNLOCK_KEY)) || 1)
  } catch {
    return 1
  }
}

export function saveUnlocked(n: number) {
  try {
    if (n > loadUnlocked()) localStorage.setItem(UNLOCK_KEY, String(n))
  } catch {
    /* sin almacenamiento */
  }
}

export function loadBest(level: number): GameHud['best'] {
  try {
    const raw = localStorage.getItem(bestKey(level))
    return raw ? (JSON.parse(raw) as GameHud['best']) : null
  } catch {
    return null
  }
}

export function saveBest(level: number, time: number, notes: number) {
  const prev = loadBest(level)
  // Mejor = más notas; a igualdad, menos tiempo
  const better = !prev || notes > prev.notes || (notes === prev.notes && time < prev.time)
  const best = better ? { time, notes } : prev
  try {
    localStorage.setItem(bestKey(level), JSON.stringify(best))
  } catch {
    /* sin almacenamiento */
  }
  return best
}

export const formatClock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`
