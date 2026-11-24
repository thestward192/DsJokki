import { create } from 'zustand'

/**
 * Progreso de carga real (no hay modelos que descargar: lo que tarda es el
 * código 3D, la fuente y el primer render). Lo usa la pantalla de carga.
 */
interface BootState {
  /** El trozo de código de la escena ya se ejecutó */
  sceneLoaded: boolean
  /** Se pintó el primer frame */
  firstFrame: boolean
  /** La fuente pixel está lista */
  fontReady: boolean
  set: (p: Partial<Omit<BootState, 'set'>>) => void
}

export const useBootStore = create<BootState>((set) => ({
  sceneLoaded: false,
  firstFrame: false,
  fontReady: false,
  set: (p) => set(p),
}))

export const bootProgress = (s: BootState) => (s.sceneLoaded ? 0.45 : 0.15) + (s.fontReady ? 0.2 : 0) + (s.firstFrame ? 0.35 : 0)
