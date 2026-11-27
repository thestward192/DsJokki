import { useEffect } from 'react'
import { sfx } from '../audio/sfx'
import { acceptsInput, useConsoleStore } from '../store/useConsoleStore'
import { useOsStore } from '../store/useOsStore'
import { consoleInput, GAME_KEY_MAP, KEY_MAP } from './input'

/**
 * Entradas de la consola (DESIGN §6.5):
 * - Teclado → bus de botones (solo con la consola activa: así Tab sigue
 *   sirviendo para navegar la página cuando está cerrada).
 * - Bus → clic mecánico + JOKKI OS, que decide qué hace cada botón
 *   (B solo cierra la consola desde el menú principal).
 */
export function useConsoleControls() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
      // Jugando a Pamaru: WASD, espacio y P tienen su propio sentido
      const inGame = useOsStore.getState().view === 'juego'
      const button = (inGame && GAME_KEY_MAP[e.key]) || KEY_MAP[e.key]
      if (!button || !acceptsInput(useConsoleStore.getState().state)) return
      // No robar teclas a campos de texto ni al botón con foco (Enter/Espacio lo activan)
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(t.tagName))) {
        if (e.key !== 'Escape' && !e.key.startsWith('Arrow') && !(inGame && GAME_KEY_MAP[e.key])) return
      }
      e.preventDefault()
      consoleInput.press(button)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(
    () =>
      consoleInput.subscribe((b) => {
        sfx.button()
        useOsStore.getState().input(b)
      }),
    [],
  )

  // Al encender la consola, JOKKI OS arranca (aviso o directamente al inicio)
  useEffect(
    () =>
      useConsoleStore.subscribe((s, prev) => {
        if (s.state === 'on' && prev.state !== 'on') useOsStore.getState().boot()
      }),
    [],
  )
}
