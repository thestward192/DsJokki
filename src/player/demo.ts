import { songs } from '../data/songs'

/**
 * SOLO DESARROLLO: con `?demo` en la URL se rellenan las dos primeras
 * canciones con contenido público de los ejemplos oficiales de las APIs,
 * para poder probar el reproductor mientras los IDs reales están PENDIENTE.
 * En producción (npm run build) este código no hace nada.
 */
export function applyDemoIds() {
  if (!import.meta.env.DEV) return
  if (!new URLSearchParams(location.search).has('demo')) return
  // Vídeo de ejemplo de la documentación de la YouTube IFrame API
  songs[0].youtubeId = 'M7lc1UVf-VE'
  songs[1].youtubeId = 'M7lc1UVf-VE'
  // Episodio de ejemplo de la documentación del Spotify iFrame API
  songs[0].spotifyUri = 'spotify:episode:7makk4oTQel546B0PZlDM5'
  songs[1].spotifyUri = 'spotify:episode:7makk4oTQel546B0PZlDM5'
  songs[0].bpm = 120
  console.info('[demo] IDs de prueba activados para las canciones 1 y 2')
}
