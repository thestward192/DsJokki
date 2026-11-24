import { create } from 'zustand'

/**
 * Ciclo de vida de la consola (DESIGN §6.2):
 *   closed → opening (cámara se acerca + tapa se abre)
 *          → booting (destello + logo)
 *          → on      (fase 4: JOKKI OS)
 *          → closing (tapa se cierra + cámara vuelve) → closed
 */
export type ConsoleState = 'closed' | 'opening' | 'booting' | 'on' | 'closing'

interface ConsoleStore {
  state: ConsoleState
  open: () => void
  close: () => void
  /** Uso interno de las animaciones para avanzar de estado. */
  setState: (s: ConsoleState) => void
}

export const useConsoleStore = create<ConsoleStore>((set, get) => ({
  state: 'closed',
  open: () => {
    if (get().state === 'closed') set({ state: 'opening' })
  },
  close: () => {
    const s = get().state
    if (s === 'on' || s === 'booting') set({ state: 'closing' })
  },
  setState: (state) => set({ state }),
}))

/** La cámara está (o va) encuadrando la consola. */
export const isFocused = (s: ConsoleState) => s === 'opening' || s === 'booting' || s === 'on'
/** Se aceptan botones / teclado de la consola. */
export const acceptsInput = (s: ConsoleState) => s === 'booting' || s === 'on'
