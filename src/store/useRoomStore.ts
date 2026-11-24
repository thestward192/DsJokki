import { create } from 'zustand'

/**
 * Estado de la habitación fuera de la consola: el diálogo RPG que abren
 * algunos objetos de la mesa (p. ej. el billete de avión).
 */
interface RoomState {
  dialog: string | null
  say: (text: string) => void
  closeDialog: () => void
}

export const useRoomStore = create<RoomState>((set) => ({
  dialog: null,
  say: (text) => set({ dialog: text }),
  closeDialog: () => set({ dialog: null }),
}))
