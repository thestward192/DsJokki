import type { ConsoleButton } from '../console/input'

/**
 * Secretos (DESIGN §6.6, fase 10).
 *
 * Combinación ORIGINAL (no el "código Konami", ver DECISIONES.md):
 *   ↑ ↓ ← → ↑ ↓ ← → A B
 * Se introduce con la cruceta y los botones de la consola encendida.
 * Si se cambia aquí, cambiar también la pista del billete (room/desk/textures.ts).
 */
export const SECRET_CODE: ConsoleButton[] = ['up', 'down', 'left', 'right', 'up', 'down', 'left', 'right', 'A', 'B']

/** Texto de la pista impresa en el billete de avión. */
export const SECRET_HINT = 'LOCALIZADOR: ↑↓←→ ↑↓←→ A·B'

/** Clics seguidos en el gato de la ventana para que salte a la mesa. */
export const CAT_CLICKS = 5
/** Tiempo máximo entre clics para que cuenten como "seguidos" (ms). */
export const CAT_CLICK_WINDOW = 1500

const KEY = 'jokki.secret'

export function loadSecretUnlocked(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function saveSecretUnlocked() {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    /* sin almacenamiento: dura solo esta visita */
  }
}
