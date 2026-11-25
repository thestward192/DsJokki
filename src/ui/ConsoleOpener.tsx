import { useEffect, useRef } from 'react'
import { useConsoleStore } from '../store/useConsoleStore'
import { useBootStore } from '../store/useBootStore'

/**
 * Forma accesible de encender la consola (DESIGN §9.5: todo usable con
 * teclado). Solo se ve al llegar con Tab: la pista visible es el bocadillo
 * "¡Tócame!" que flota sobre la consola (ConsoleHintTag).
 * Al cerrar la consola, el foco vuelve aquí.
 */
export function ConsoleOpener() {
  const state = useConsoleStore((s) => s.state)
  const open = useConsoleStore((s) => s.open)
  const loaded = useBootStore((s) => s.firstFrame)
  const ref = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (state !== 'closed') {
      wasOpen.current = true
    } else if (wasOpen.current) {
      wasOpen.current = false
      // Devolver el foco al cerrar (solo si veníamos usando el teclado)
      if (document.activeElement === document.body) ref.current?.focus({ preventScroll: true })
    }
  }, [state])

  if (state !== 'closed' || !loaded) return null

  return (
    <button ref={ref} className="console-opener is-quiet" onClick={open}>
      <span className="console-opener__arrow" aria-hidden="true">
        ▶
      </span>{' '}
      <span className="console-opener__mouse">Toca la consola para encenderla</span>
      <span className="sr-only">Encender la consola JOKKI POCKET</span>
    </button>
  )
}
