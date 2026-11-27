import { useEffect, useRef, type PointerEvent as RPointerEvent } from 'react'
import { GAME_HELD_KEY } from '../console/input'
import { copy } from '../data/copy'
import { useAppStore } from '../store/useAppStore'
import { getGame } from './Game'
import { formatClock, useGameStore } from './useGameStore'

/**
 * Lienzo del juego. Se engancha a la partida compartida mientras está
 * montado y la pone en marcha; al desmontarse la pausa (el bucle se para:
 * cero coste cuando no se ve).
 */
export function GameCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useAppStore((s) => s.reducedMotion)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const game = getGame()
    const detach = game.attach(canvas)
    game.run()
    return detach
  }, [])

  useEffect(() => {
    getGame().reducedMotion = reducedMotion
  }, [reducedMotion])

  return <canvas ref={ref} className={`game-canvas${className ? ` ${className}` : ''}`} aria-label="Juego de Pamaru" />
}

/**
 * Teclas MANTENIDAS (izquierda/derecha). Las pulsaciones sueltas (saltar,
 * pisotón) ya llegan por el bus de botones de la consola.
 */
export function useGameKeys() {
  useEffect(() => {
    const game = getGame()
    // WASD cuenta como las flechas para lo que se mantiene (andar, agacharse)
    const key = (e: KeyboardEvent) => GAME_HELD_KEY[e.key] ?? e.key
    const down = (e: KeyboardEvent) => game.keyDown(key(e))
    const up = (e: KeyboardEvent) => game.keyUp(key(e))
    const blur = () => {
      game.keyUp('ArrowLeft')
      game.keyUp('ArrowRight')
      game.keyUp('ArrowDown')
    }
    // Pestaña oculta → pausa automática
    const vis = () => {
      if (document.hidden && useGameStore.getState().status === 'playing') useGameStore.setState({ status: 'paused' })
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    document.addEventListener('visibilitychange', vis)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
      document.removeEventListener('visibilitychange', vis)
    }
  }, [])
}

/** Corazones, notas y tiempo. */
export function GameHud() {
  const hearts = useGameStore((s) => s.hearts)
  const max = useGameStore((s) => s.maxHearts)
  const notes = useGameStore((s) => s.notes)
  const total = useGameStore((s) => s.totalNotes)
  const time = useGameStore((s) => s.time)
  return (
    <div className="game-hud" aria-live="off">
      <span className="game-hud__hearts" aria-label={`${hearts} de ${max} corazones`}>
        {Array.from({ length: max }, (_, i) => (
          <i key={i} className={i < hearts ? 'is-full' : ''} />
        ))}
      </span>
      {total > 0 && (
        <span aria-label={`${notes} de ${total} notas`}>
          ♪ {notes}/{total}
        </span>
      )}
      <span>{formatClock(time)}</span>
    </div>
  )
}

/** Mensaje de estado (empezar, pausa, derrota, victoria). */
export function GameMessage() {
  const status = useGameStore((s) => s.status)
  const level = useGameStore((s) => s.level)
  const levelIndex = useGameStore((s) => s.levelIndex)
  const unlocked = useGameStore((s) => s.unlocked)
  const levelCount = useGameStore((s) => s.levelCount)
  const hasNext = useGameStore((s) => s.hasNext)
  const best = useGameStore((s) => s.best)
  const notes = useGameStore((s) => s.notes)
  const total = useGameStore((s) => s.totalNotes)
  const time = useGameStore((s) => s.time)
  const isBoss = useGameStore((s) => s.isBoss)
  const allNotes = useGameStore((s) => s.allNotes)
  const reward = useGameStore((s) => s.rewardUnlocked)
  const newReward = useGameStore((s) => s.newReward)
  if (status === 'playing') return null
  return (
    <div className="game-msg" aria-live="polite">
      {status === 'intro' && (
        <>
          <p className="game-msg__title">{isBoss ? copy.juego.bossIntro : `NIVEL ${levelIndex + 1} · ${level}`}</p>
          {isBoss && <p className="game-msg__small">{copy.juego.bossTip}</p>}
          {levelIndex === 1 && <p className="game-msg__small">{copy.juego.rhythm}</p>}
          {levelIndex === 2 && <p className="game-msg__small">{copy.juego.crouch}</p>}
          <p className="os-blink">{copy.juego.intro}</p>
          {Math.min(unlocked, levelCount) > 1 && <p className="game-msg__small">{copy.juego.pick}</p>}
          {best && !isBoss && (
            <p className="game-msg__small">
              {copy.juego.best}: ♪ {best.notes}/{total} · {formatClock(best.time)}
            </p>
          )}
        </>
      )}
      {status === 'paused' && <p>{copy.juego.paused}</p>}
      {status === 'gameover' && <p>{copy.juego.gameover}</p>}
      {status === 'won' && (
        <>
          <p className="game-msg__title">{isBoss ? copy.juego.final : copy.juego.won}</p>
          <p>{isBoss ? formatClock(time) : `♪ ${notes}/${total} · ${formatClock(time)}`}</p>
          {(isBoss || newReward) && <p className="game-msg__small">{copy.juego.total(allNotes, 21)}</p>}
          {newReward && <p className="game-msg__title">{copy.juego.rewardNew}</p>}
          {isBoss && !reward && <p className="game-msg__small">{copy.juego.rewardHint}</p>}
          <p className="os-blink">{hasNext ? copy.juego.next : copy.juego.again}</p>
        </>
      )}
    </div>
  )
}

/**
 * Botones táctiles: ◀ ▶ se mantienen; ▼ y A son pulsaciones. Se usan con el
 * dedo (pantalla de abajo de la consola y pantalla completa) y con el ratón.
 */
export function GameControls({ compact = false }: { compact?: boolean }) {
  const game = getGame()
  const hold = (dir: 'left' | 'right') => ({
    onPointerDown: (e: RPointerEvent) => {
      e.preventDefault()
      e.currentTarget.setPointerCapture?.(e.pointerId)
      game.setHeld(dir, true)
      // En la pantalla de inicio sirve para elegir nivel
      game.press(dir)
    },
    onPointerUp: () => game.setHeld(dir, false),
    onPointerCancel: () => game.setHeld(dir, false),
    onLostPointerCapture: () => game.setHeld(dir, false),
  })
  const tap = (b: 'A' | 'START') => ({
    onPointerDown: (e: RPointerEvent) => {
      e.preventDefault()
      game.press(b)
    },
  })
  return (
    <div className={`game-pad${compact ? ' is-compact' : ''}`}>
      <div className="game-pad__dir">
        <button aria-label="Izquierda" {...hold('left')}>
          ◀
        </button>
        <button
          aria-label="Agacharse / pisotón / soltar eco"
          onPointerDown={(e) => {
            e.preventDefault()
            e.currentTarget.setPointerCapture?.(e.pointerId)
            game.press('down')
            game.setHeld('down', true)
          }}
          onPointerUp={() => game.setHeld('down', false)}
          onPointerCancel={() => game.setHeld('down', false)}
          onLostPointerCapture={() => game.setHeld('down', false)}
        >
          ▼
        </button>
        <button aria-label="Derecha" {...hold('right')}>
          ▶
        </button>
      </div>
      <button className="game-pad__a" aria-label="Saltar / inflarse" {...tap('A')}>
        A
      </button>
    </div>
  )
}

/** Abre la pantalla completa (overlay fijo + Fullscreen API si existe). */
export function FullscreenButton() {
  const setFullscreen = useGameStore((s) => s.setFullscreen)
  return (
    <button
      className="game-btn"
      onClick={(e) => {
        e.currentTarget.blur()
        setFullscreen(true)
      }}
      aria-label={copy.juego.fullscreen}
    >
      ⛶
    </button>
  )
}

export function PauseButton() {
  const status = useGameStore((s) => s.status)
  return (
    <button
      className="game-btn"
      onClick={(e) => {
        e.currentTarget.blur()
        getGame().press('START')
      }}
      aria-label="Pausa" disabled={status !== 'playing' && status !== 'paused'}>
      {status === 'paused' ? '▶' : '❚❚'}
    </button>
  )
}
