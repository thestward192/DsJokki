import { songs } from '../data/songs'

/**
 * SOLO DESARROLLO: con `?demo` en la URL, las dos primeras canciones usan un
 * episodio público de la documentación del Spotify iFrame API, para probar
 * Spotify mientras sus URIs reales están PENDIENTE. (YouTube ya tiene los IDs
 * reales.) En producción (npm run build) este código no hace nada.
 */
export function applyDemoIds() {
  if (!import.meta.env.DEV) return
  if (!new URLSearchParams(location.search).has('demo')) return
  songs[0].spotifyUri = 'spotify:episode:7makk4oTQel546B0PZlDM5'
  songs[1].spotifyUri = 'spotify:episode:7makk4oTQel546B0PZlDM5'
  songs[0].bpm = 120
  console.info('[demo] URIs de prueba de Spotify activadas para las canciones 1 y 2')
}
