import { saveSecretUnlocked } from '../data/secret'
import { NOTE_LEVELS } from './levels'
import { loadBest } from './useGameStore'

/**
 * Premio del juego: conseguir las 21 notas (récord de los 3 niveles) desbloquea
 * la app ??? (como la combinación secreta), muestra en ella el billete a Tokio
 * completo y añade el color de consola "Pamaru" en AJUSTES.
 */
export const NOTES_NEEDED = 21
const KEY = 'jokki.game.reward'

export function totalNotes() {
  let n = 0
  for (let i = 0; i < NOTE_LEVELS; i++) n += loadBest(i)?.notes ?? 0
  return n
}

export function rewardUnlocked() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

/** Comprueba tras cada victoria; devuelve true si se acaba de desbloquear. */
export function checkReward() {
  if (rewardUnlocked() || totalNotes() < NOTES_NEEDED) return false
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    /* sin almacenamiento: el premio dura la visita */
  }
  saveSecretUnlocked()
  return true
}
