import { copy } from '../data/copy'
import { useGameStore } from './useGameStore'

export function FullscreenExitButton() {
  const setFullscreen = useGameStore((s) => s.setFullscreen)
  return (
    <button className="game-btn game-btn--exit" onClick={() => setFullscreen(false)} aria-label="Salir de pantalla completa">
      ✕ {copy.juego.exitFull}
    </button>
  )
}
