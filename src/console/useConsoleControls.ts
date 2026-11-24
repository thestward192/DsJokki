import { useEffect } from 'react'
import { sfx } from '../audio/sfx'
import { acceptsInput, useConsoleStore } from '../store/useConsoleStore'
import { consoleInput, KEY_MAP } from './input'

/**
 * Teclado de la consola (DESIGN §6.5) y comportamiento mínimo de la fase 3:
 * - Cualquier botón suena y anima su pieza 3D (lo hace el propio botón).
 * - B / Escape cierra la consola. En la fase 4 JOKKI OS tomará el control
 *   y B solo cerrará desde el menú principal.
 * Las teclas solo se capturan con la consola activa: así Tab sigue sirviendo
 * para navegar la página cuando está cerrada.
 */
export function useConsoleControls() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
      const button = KEY_MAP[e.key]
      if (!button || !acceptsInput(useConsoleStore.getState().state)) return
      // No robar teclas a campos de texto u otros controles enfocados
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return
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
        if (b === 'B') useConsoleStore.getState().close()
      }),
    [],
  )
}
