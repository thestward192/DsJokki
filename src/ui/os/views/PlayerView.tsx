import { useRef } from 'react'
import { copy } from '../../../data/copy'
import { songs } from '../../../data/songs'
import { useBeatCss } from '../../../player/beat'
import { useOsStore } from '../../../store/useOsStore'
import { formatTime, usePlayerStore } from '../../../store/usePlayerStore'

const BARS = 12

/**
 * Reproductor propio (DESIGN §6.6): barra de progreso pixelada, tiempo,
 * anterior / play-pausa / siguiente y un visualizador al ritmo.
 * El audio viene de YouTube o Spotify; los controles los ponemos nosotros.
 */
export function PlayerView() {
  const current = usePlayerStore((s) => s.current)
  const status = usePlayerStore((s) => s.status)
  const platform = usePlayerStore((s) => s.platform)
  const position = usePlayerStore((s) => s.position)
  const duration = usePlayerStore((s) => s.duration)
  const error = usePlayerStore((s) => s.error)
  const seek = usePlayerStore((s) => s.seek)
  const pointerSelect = useOsStore((s) => s.pointerSelect)
  const root = useRef<HTMLDivElement>(null)
  useBeatCss(root)

  const song = current !== null ? songs[current] : null
  const progress = duration > 0 ? Math.min(1, position / duration) : 0
  const playing = status === 'playing' || status === 'loading'

  return (
    <div className="os-player" ref={root}>
      <header className="os-header">
        <span className="os-tab">{copy.player.title}</span>
        <button className="os-header__back" onClick={() => useOsStore.getState().input('B')}>
          {copy.common.back}
        </button>
      </header>

      <div className="os-player__box">
        {song ? (
          <>
            <p className="os-player__title">
              <span className="os-dim">{String(song.n).padStart(2, '0')}</span> {song.title}
            </p>
            <p className="os-dim os-player__status" aria-live="polite">
              {status === 'loading' && copy.player.loading}
              {status === 'ended' && copy.player.ended}
              {status === 'error' && `${copy.player.error}: ${error}`}
              {(status === 'playing' || status === 'paused') && (platform === 'youtube' ? 'YOUTUBE' : 'SPOTIFY')}
            </p>
          </>
        ) : (
          <p>{copy.player.nothing}</p>
        )}

        {/* Visualizador: barras que saltan con el pulso */}
        <div className={`os-viz${playing ? ' is-on' : ''}`} aria-hidden="true">
          {Array.from({ length: BARS }, (_, i) => (
            <span key={i} style={{ ['--i' as string]: ((i * 7) % BARS) / BARS }} />
          ))}
        </div>

        {/* Progreso: clic para saltar */}
        <div
          className="os-progress"
          role="slider"
          aria-label="Progreso"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(position)}
          aria-valuetext={`${formatTime(position)} de ${formatTime(duration)}`}
          onClick={(e) => {
            if (!duration) return
            const r = e.currentTarget.getBoundingClientRect()
            seek(((e.clientX - r.left) / r.width) * duration)
          }}
        >
          <span className="os-progress__fill" style={{ width: `${progress * 100}%` }} />
        </div>
        <p className="os-player__time">
          <span>{formatTime(position)}</span>
          <span>{formatTime(duration)}</span>
        </p>

        <div className="os-player__controls">
          <button aria-label="Anterior" onClick={() => pointerSelect(0)}>
            ◀◀
          </button>
          <button aria-label={playing ? 'Pausa' : 'Reproducir'} className="is-main" onClick={() => pointerSelect(1)}>
            {playing ? '❚❚' : '▶'}
          </button>
          <button aria-label="Siguiente" onClick={() => pointerSelect(2)}>
            ▶▶
          </button>
        </div>
      </div>

      <footer className="os-footer">{platform === 'spotify' ? copy.player.spotifyNotice : copy.player.legend}</footer>
    </div>
  )
}
