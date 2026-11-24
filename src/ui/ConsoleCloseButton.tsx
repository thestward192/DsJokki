import { acceptsInput, useConsoleStore } from '../store/useConsoleStore'

/** Botón visible para cerrar la consola (DESIGN §6.2, paso 5). */
export function ConsoleCloseButton() {
  const state = useConsoleStore((s) => s.state)
  const close = useConsoleStore((s) => s.close)
  if (!acceptsInput(state)) return null

  return (
    <button className="pixel-button console-close" onClick={close} aria-label="Cerrar la consola">
      ✕ CERRAR <span className="console-close__hint">(Esc)</span>
    </button>
  )
}
