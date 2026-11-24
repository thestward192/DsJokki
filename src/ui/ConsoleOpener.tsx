import { useEffect, useRef, useState } from 'react'
import { useConsoleStore } from '../store/useConsoleStore'
import { useBootStore } from '../store/useBootStore'

/**
 * Forma accesible de encender la consola (DESIGN §9.5: todo usable con
 * teclado). La primera vez se ve como pista ("Toca la consola"); después de
 * abrirla una vez queda oculta y solo aparece al llegar con Tab.
 * Al cerrar la consola, el foco vuelve aquí.
 */
export function ConsoleOpener() {
  const state = useConsoleStore((s) => s.state)
  const open = useConsoleStore((s) => s.open)
  const loaded = useBootStore((s) => s.firstFrame)
  const [used, setUsed] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (state !== 'closed') {
      wasOpen.current = true
      setUsed(true)
    } else if (wasOpen.current) {
      wasOpen.current = false
      // Devolver el foco al cerrar (solo si veníamos usando el teclado)
      if (document.activeElement === document.body) ref.current?.focus({ preventScroll: true })
    }
  }, [state])

  if (state !== 'closed' || !loaded) return null

  return (
    <button ref={ref} className={`console-opener${used ? ' is-quiet' : ''}`} onClick={open}>
      <span className="console-opener__arrow" aria-hidden="true">
        ▶
      </span>{' '}
      <span className="console-opener__mouse">Toca la consola para encenderla</span>
      <span className="sr-only">Encender la consola JOKKI POCKET</span>
    </button>
  )
}
