/**
 * Bus de botones de la consola. Clic en el botón 3D, teclado y (más adelante)
 * botones táctiles emiten aquí; la animación del botón, el sonido y JOKKI OS
 * (fase 4) escuchan aquí. Un solo camino para todas las entradas.
 */
export type ConsoleButton = 'up' | 'down' | 'left' | 'right' | 'A' | 'B' | 'X' | 'Y' | 'START' | 'SELECT'

type Listener = (button: ConsoleButton) => void

const listeners = new Set<Listener>()

export const consoleInput = {
  press(button: ConsoleButton) {
    listeners.forEach((l) => l(button))
  },
  subscribe(listener: Listener) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

/** Mapa de teclado (DESIGN §6.5 + decisiones: Tab solo con la consola activa, y S como SELECT). */
export const KEY_MAP: Record<string, ConsoleButton> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  Enter: 'A',
  z: 'A',
  Z: 'A',
  Escape: 'B',
  x: 'B',
  X: 'B',
  ' ': 'START',
  Tab: 'SELECT',
  s: 'SELECT',
  S: 'SELECT',
}

/**
 * Teclas del JUEGO de Pamaru (se miran antes que KEY_MAP mientras se juega):
 * WASD para moverse, ESPACIO para saltar/inflarse y P para pausar.
 * Las flechas, Z/Enter (A) y Esc/X (B, salir) siguen funcionando igual.
 */
export const GAME_KEY_MAP: Record<string, ConsoleButton> = {
  a: 'left',
  A: 'left',
  d: 'right',
  D: 'right',
  w: 'up',
  W: 'up',
  s: 'down',
  S: 'down',
  ' ': 'A',
  p: 'START',
  P: 'START',
}

/** Tecla física → la flecha equivalente (para saber qué se MANTIENE pulsado). */
export const GAME_HELD_KEY: Record<string, string> = { a: 'ArrowLeft', A: 'ArrowLeft', d: 'ArrowRight', D: 'ArrowRight', s: 'ArrowDown', S: 'ArrowDown' }
