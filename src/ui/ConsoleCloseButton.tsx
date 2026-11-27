import { useAppStore } from '../store/useAppStore'
import { acceptsInput, useConsoleStore } from '../store/useConsoleStore'

/** Botón visible para cerrar la consola (DESIGN §6.2, paso 5). */
export function ConsoleCloseButton() {
  const state = useConsoleStore((s) => s.state)
  const close = useConsoleStore((s) => s.close)
  const isMobile = useAppStore((s) => s.isMobile)
  if (!acceptsInput(state)) return null

  return (
    <>
      <button className="pixel-button console-close" onClick={close} aria-label="Cerrar la consola">
        ✕ CERRAR <span className="console-close__hint">(Esc)</span>
      </button>
      {/* Móvil en apaisado: las pantallas quedan pequeñas; en vertical se ven mucho más grandes */}
      {isMobile && <p className="rotate-hint">↻ En vertical se ve más grande</p>}
    </>
  )
}
