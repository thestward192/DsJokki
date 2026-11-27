import { copy } from '../data/copy'
import { formatPrice, openExternal, products, SHOP_URL, socials } from '../data/links'
import { album, isAvailable, songs } from '../data/songs'
import { AlbumArt } from './os/AlbumArt'
import './simple.css'

/**
 * Versión simple 2D (DESIGN §9.5): portada, lista de canciones con sus
 * enlaces, tienda y redes. Para dispositivos sin WebGL o para quien la pida.
 * No carga nada de 3D (la escena va en un trozo de código aparte).
 */
export function SimplePage({ webgl, onBack }: { webgl: boolean; onBack: () => void }) {
  const playlist = isAvailable(album.youtubePlaylistId) ? `https://www.youtube.com/playlist?list=${album.youtubePlaylistId}` : null

  return (
    <main className="simple">
      <header className="simple__header">
        <AlbumArt className="simple__cover" />
        <div>
          <p className="simple__artist">
            {album.artist} <span lang="ja">{album.artistJp}</span>
          </p>
          <h1 className="simple__title">{album.title}</h1>
          {playlist && (
            <a className="simple__btn simple__btn--main" href={playlist} target="_blank" rel="noopener noreferrer">
              ▶ Escuchar el disco en YouTube
            </a>
          )}
        </div>
      </header>

      <section aria-labelledby="simple-songs">
        <h2 id="simple-songs">Canciones</h2>
        <ol className="simple__songs">
          {songs.map((s) => (
            <li key={s.n}>
              <span className="simple__song-title">{s.title}</span>
              <span className="simple__song-links">
                {isAvailable(s.youtubeId) ? (
                  <a href={`https://www.youtube.com/watch?v=${s.youtubeId}`} target="_blank" rel="noopener noreferrer">
                    YouTube
                  </a>
                ) : (
                  <span className="simple__soon">YouTube: {copy.common.soon}</span>
                )}
                {isAvailable(s.spotifyUri) ? (
                  <a href={`https://open.spotify.com/${s.spotifyUri.split(':').slice(1).join('/')}`} target="_blank" rel="noopener noreferrer">
                    Spotify
                  </a>
                ) : (
                  <span className="simple__soon">Spotify: {copy.common.soon}</span>
                )}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="simple-shop">
        <h2 id="simple-shop">Tienda</h2>
        <ul className="simple__shop">
          {products.map((p) => (
            <li key={p.id}>
              <button onClick={() => openExternal(p.url)}>
                {p.name} · {p.soldOut ? 'Agotado' : formatPrice(p)}
              </button>
            </li>
          ))}
        </ul>
        <a className="simple__btn" href={SHOP_URL} target="_blank" rel="noopener noreferrer">
          Ir a jokkishop.com
        </a>
      </section>

      <section aria-labelledby="simple-social">
        <h2 id="simple-social">Redes</h2>
        <ul className="simple__social">
          {socials.map((s) => (
            <li key={s.id}>
              {isAvailable(s.url) ? (
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label} <span>{s.handle}</span>
                </a>
              ) : (
                <span className="simple__soon">
                  {s.label}: {copy.common.soon}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <footer className="simple__footer">
        {webgl ? (
          <button className="simple__btn" onClick={onBack}>
            ← Volver a la habitación 3D
          </button>
        ) : (
          <p>Tu navegador no puede mostrar la versión 3D. ¡Aquí tienes todo lo importante!</p>
        )}
      </footer>
    </main>
  )
}

/** ¿Hay WebGL? (sin él, solo la versión simple) */
export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
