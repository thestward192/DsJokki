import { useEffect, useRef } from 'react'
import { copy } from '../data/copy'
import { useAppStore } from '../store/useAppStore'
import { useConsoleStore } from '../store/useConsoleStore'
import { useOsStore } from '../store/useOsStore'
import { FullscreenExitButton } from './FullscreenExit'
import { GameCanvas, GameControls, GameHud, GameMessage, PauseButton, useGameKeys } from './GameUi'
import { useGameStore } from './useGameStore'

type OrientationLock = { lock?: (o: string) => Promise<void>; unlock?: () => void }

/**
 * Pantalla completa del juego. Siempre es una capa fija que tapa toda la
 * página; además pide la Fullscreen API del navegador (Android, escritorio)
 * y, si se puede, gira a horizontal. En iPhone, que no deja poner un
 * elemento a pantalla completa, se queda la capa fija (se ve igual).
 * Los mandos táctiles solo aparecen en pantallas táctiles.
 */
export function GameFullscreen() {
  const open = useGameStore((s) => s.fullscreen)
  if (!open) return null
  return <Overlay />
}

function Overlay() {
  const ref = useRef<HTMLDivElement>(null)
  const isMobile = useAppStore((s) => s.isMobile)
  const setFullscreen = useGameStore((s) => s.setFullscreen)
  useGameKeys()

  // Si se sale del juego o se cierra la consola, la pantalla completa también se cierra
  useEffect(() => {
    const check = () => {
      if (useOsStore.getState().view !== 'juego' || useConsoleStore.getState().state !== 'on') setFullscreen(false)
    }
    const a = useOsStore.subscribe(check)
    const b = useConsoleStore.subscribe(check)
    return () => {
      a()
      b()
    }
  }, [setFullscreen])

  useEffect(() => {
    const el = ref.current
    let entered = false
    const orientation = (screen as unknown as { orientation?: OrientationLock }).orientation
    if (el?.requestFullscreen) {
      el.requestFullscreen({ navigationUI: 'hide' })
        .then(() => {
          entered = true
          return orientation?.lock?.('landscape')
        })
        .catch(() => {
          /* sin permiso o no soportado: se queda la capa fija */
        })
    }
    // Si el usuario sale con el gesto/tecla del sistema, cerramos la capa
    const onChange = () => {
      if (entered && !document.fullscreenElement) setFullscreen(false)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      try {
        orientation?.unlock?.()
      } catch {
        /* nada */
      }
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    }
  }, [setFullscreen])

  return (
    <div ref={ref} className={`game-full${isMobile ? ' is-touch' : ''}`} role="dialog" aria-label="Juego de Pamaru en pantalla completa">
      <div className="game-full__top">
        <span className="game-full__title">{copy.juego.title}</span>
        <GameHud />
        <span className="game-full__tools">
          <PauseButton />
          <FullscreenExitButton />
        </span>
      </div>
      <div className="game-full__stage">
        <GameCanvas className="game-canvas--full" />
        <div className="game-full__msg">
          <GameMessage />
        </div>
      </div>
      {isMobile ? <GameControls /> : <p className="game-full__help">{copy.juego.help} · ESC salir</p>}
    </div>
  )
}
