import { useRef } from 'react'
import { copy } from '../../data/copy'
import { useBeatCss } from '../../player/beat'
import { formatTime, usePlayerStore } from '../../store/usePlayerStore'
import { formatPrice, products, socials } from '../../data/links'
import { album, isAvailable, songs } from '../../data/songs'
import { useOsStore } from '../../store/useOsStore'
import { CONSOLE_COLORS, useSettingsStore } from '../../store/useSettingsStore'
import { AlbumArt } from './AlbumArt'
import { PixelIcon } from './PixelIcon'
import { ScreenFrame } from './ScreenFrame'
import { GameCanvas } from '../../game/GameUi'

/**
 * Pantalla superior (DESIGN §6.3). Por defecto, la portada "respirando".
 * Algunas apps la usan para ampliar lo elegido abajo, como en las consolas
 * de dos pantallas. En la fase 5 aquí va el reproductor.
 */
export function TopScreen() {
  const view = useOsStore((s) => s.view)
  const index = useOsStore((s) => s.index)
  const platform = useSettingsStore((s) => s.platform)
  const consoleColor = useSettingsStore((s) => s.consoleColor)
  const current = usePlayerStore((s) => s.current)
  const status = usePlayerStore((s) => s.status)
  const position = usePlayerStore((s) => s.position)
  const duration = usePlayerStore((s) => s.duration)
  const playingPlatform = usePlayerStore((s) => s.platform)
  const barRef = useRef<HTMLElement>(null)
  useBeatCss(barRef)

  // Con algo cargado, la pantalla superior es del reproductor (§6.3): el vídeo
  // tiene que quedar visible sin taparlo. El iframe real vive en PlayerHost y
  // se coloca encima de este hueco.
  const playerActive = current !== null && status !== 'idle'

  // JUEGO: la pantalla de arriba entera es del juego (aunque suene música)
  if (view === 'juego') {
    return (
      <ScreenFrame label="Pantalla superior: juego de Pamaru">
        <GameCanvas className="game-canvas--top" />
      </ScreenFrame>
    )
  }

  let content
  switch (playerActive ? 'player' : view) {
    case 'player':
      content = (
        <div className="os-video-slot" data-player-slot>
          <span className="os-dim">{status === 'error' ? copy.player.error : copy.player.loading}</span>
        </div>
      )
      break
    case 'lista': {
      const song = songs[index]
      const yt = isAvailable(song.youtubeId)
      const sp = isAvailable(song.spotifyUri)
      content = (
        <div className="os-top-detail">
          <AlbumArt className="os-cover--small" />
          <div>
            <p className="os-dim">PISTA {String(song.n).padStart(2, '0')}</p>
            <p className="os-big">{song.title}</p>
            <p className="os-dim os-small">YouTube: {yt ? 'OK' : copy.common.soon}</p>
            <p className="os-dim os-small">Spotify: {sp ? 'OK' : copy.common.soon}</p>
          </div>
        </div>
      )
      break
    }
    case 'diario':
      content = (
        <article className="os-note">
          <p className="os-dim">
            {String(index + 1).padStart(2, '0')} / {songs.length} · {songs[index].title}
          </p>
          <p>{copy.diario.notes[index]}</p>
        </article>
      )
      break
    case 'tienda': {
      const p = products[index]
      // Ficha del producto: foto real de la tienda, nombre, precio y tallas
      content = (
        <div className="os-top-detail os-shop">
          <div className={`os-product os-product--photo${p.soldOut ? ' is-soldout' : ''}`}>
            {p.image ? <img src={p.image} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" /> : <PixelIcon name="tienda" size={56} />}
            {p.soldOut && <span className="os-product__stamp">{copy.tienda.soldOut}</span>}
          </div>
          <div>
            <p className="os-shop__name">{p.name}</p>
            <p className="os-shop__price">{p.soldOut ? copy.tienda.soldOut : formatPrice(p)}</p>
            {p.variants.length > 0 && (
              <p className="os-small os-dim">
                {copy.tienda.sizes}:{' '}
                {p.variants.map((v) => (
                  <span key={v.name} className={v.soldOut ? 'os-variant is-out' : 'os-variant'}>
                    {v.name}
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      )
      break
    }
    case 'jokki':
      content = (
        <div className="os-top-detail">
          <div className="os-avatar">
            <PixelIcon name="avatar" size={72} title="Avatar de Jokki" />
          </div>
          <div>
            <p className="os-big">
              {copy.jokki.name} <span className="os-dim">{copy.jokki.nameJp}</span>
            </p>
            <p>{copy.jokki.level}</p>
            <p className="os-dim">{copy.jokki.class}</p>
          </div>
        </div>
      )
      break
    case 'redes':
      content = (
        <div className="os-center">
          <PixelIcon name="redes" size={56} />
          <p className="os-big">{socials[index].label}</p>
          <p className="os-dim">{isAvailable(socials[index].url) ? socials[index].handle : copy.common.soon}</p>
        </div>
      )
      break
    case 'ajustes':
      content = (
        <div className="os-center">
          <span className="os-color-chip" style={{ background: CONSOLE_COLORS[consoleColor].color }} aria-hidden="true" />
          <p className="os-big">JOKKI POCKET</p>
          <p className="os-dim">{CONSOLE_COLORS[consoleColor].label}</p>
        </div>
      )
      break
    default:
      content = (
        <div className="os-top-cover">
          <AlbumArt className="os-breathe" />
        </div>
      )
  }

  return (
    <ScreenFrame label="Pantalla superior">
      <div className="os-top">
        {content}
        {playerActive && current !== null ? (
          <footer className="os-top-bar" ref={barRef}>
            <span className={`os-cat${status === 'playing' ? ' is-dancing' : ''}`} aria-hidden="true">
              <PixelIcon name="gato" size={16} />
            </span>
            <span className="os-top-bar__title">{songs[current].title}</span>
            <span className="os-top-bar__time">
              {formatTime(position)} / {formatTime(duration)}
            </span>
            <span className="os-top-bar__platform">{playingPlatform === 'spotify' ? 'SP' : 'YT'}</span>
          </footer>
        ) : (
          <footer className="os-top-bar">
            <span className="os-top-bar__title">{album.title}</span>
            <span className="os-top-bar__platform">{platform === 'youtube' ? copy.common.youtube : copy.common.spotify}</span>
          </footer>
        )}
      </div>
    </ScreenFrame>
  )
}
