import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { copy } from '../data/copy'
import { songs } from '../data/songs'
import { useAppStore } from '../store/useAppStore'
import { useConsoleStore } from '../store/useConsoleStore'
import { useOsStore } from '../store/useOsStore'
import { playerDom, usePlayerStore } from '../store/usePlayerStore'
import { computeHostMode, VIDEO_H, VIDEO_W, type HostMode } from './hostMode'

/** Elemento del contenedor: PlayerAnchor (dentro del Canvas) le escribe el transform. */
export const hostRef: { el: HTMLDivElement | null; mode: HostMode } = { el: null, mode: 'hidden' }

/**
 * Contenedor persistente de los iframes de YouTube y Spotify. Se crea una vez
 * y nunca se mueve en el DOM (mover un iframe lo recarga y corta la música);
 * solo cambia de posición/tamaño según el modo.
 */
export function PlayerHost() {
  const ytRef = useRef<HTMLDivElement>(null)
  const spRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<HostMode>('hidden')
  const platform = usePlayerStore((s) => s.platform)
  const current = usePlayerStore((s) => s.current)
  const status = usePlayerStore((s) => s.status)
  const openPlayer = useOsStore((s) => s.openPlayer)

  useLayoutEffect(() => {
    playerDom.youtube = ytRef.current
    playerDom.spotify = spRef.current
    hostRef.el = boxRef.current
  }, [])

  // Recalcular el modo cuando cambie algo relevante
  useEffect(() => {
    const update = () => {
      const m = computeHostMode()
      hostRef.mode = m
      setMode(m)
    }
    update()
    const unsubs = [usePlayerStore.subscribe(update), useConsoleStore.subscribe(update), useAppStore.subscribe(update)]
    return () => unsubs.forEach((u) => u())
  }, [])

  // Celular: al cerrar la consola, YouTube se pausa (decisión acordada)
  useEffect(
    () =>
      useConsoleStore.subscribe((s, prev) => {
        if (prev.state === 'on' && s.state !== 'on' && useAppStore.getState().isMobile) {
          const p = usePlayerStore.getState()
          if (p.platform === 'youtube' && p.status === 'playing') p.pause()
        }
      }),
    [],
  )

  // Modo "slot" (celular): seguir el hueco de la pantalla superior 2D
  useEffect(() => {
    if (mode !== 'slot') return
    let raf = 0
    const loop = () => {
      const slot = document.querySelector<HTMLElement>('.mobile-console [data-player-slot]')
      const el = boxRef.current
      if (slot && el) {
        const r = slot.getBoundingClientRect()
        el.style.transform = `translate(${r.left}px, ${r.top}px)`
        el.style.width = `${r.width}px`
        el.style.height = `${r.height}px`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [mode])

  // Limpiar estilos en línea al salir de los modos posicionados por JS
  useLayoutEffect(() => {
    const el = boxRef.current
    if (!el) return
    if (mode === 'screen3d') {
      el.style.width = `${VIDEO_W}px`
      el.style.height = `${VIDEO_H}px`
    } else if (mode !== 'slot') {
      el.style.transform = ''
      el.style.width = ''
      el.style.height = ''
    }
  }, [mode])

  const song = current !== null ? songs[current] : null
  const floating = mode === 'mini' || mode === 'bar'

  return (
    <div className={`player-host is-${mode}${floating ? ' is-floating' : ''}`} aria-hidden={mode === 'hidden'}>
      {floating && song && (
        <div className="player-host__head">
          <span className={`eq${status === 'playing' ? ' is-on' : ''}`} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="player-host__label">
            {copy.player.nowPlaying} · {song.title}
          </span>
          <button className="player-host__open" onClick={openPlayer} aria-label={copy.player.reopenLong}>
            {copy.player.reopen}
          </button>
        </div>
      )}
      <div ref={boxRef} className="player-host__box">
        <div ref={ytRef} className="player-host__frame" hidden={platform !== 'youtube'} />
        <div ref={spRef} className="player-host__frame" hidden={platform !== 'spotify'} />
      </div>
    </div>
  )
}
