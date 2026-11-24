// DESIGN §8.1. IDs de YouTube del álbum oficial (lista facilitada por el cliente).
// Spotify y BPM siguen PENDIENTE; la app funciona aunque falten ("Próximamente").

export const PENDING = 'PENDIENTE'

export type Mood = 'atardecer' | 'lluvia' | 'neon' | 'noche-clara' | 'niebla' | 'amanecer' | 'lluvia-fuerte'

export interface Song {
  n: number
  title: string
  youtubeId: string
  spotifyUri: string
  bpm: number
  mood: Mood
}

export const album = {
  title: 'Solo necesitaba ir a Japón',
  titleJp: '日本に行きたかっただけ',
  artist: 'Jokki',
  artistJp: 'ジョツキ',
  cover: '/textures/cover.jpg', // PENDIENTE: aún no existe, se usa una portada dibujada
  spotifyAlbumUri: 'spotify:album:PENDIENTE',
  youtubePlaylistId: 'OLAK5uy_mSWOj8uWaXohLXMgqOvfdlc33MLTaj9OE',
}

export const songs: Song[] = [
  { n: 1, title: 'Solo necesitaba ir a Japón', youtubeId: 'aPkTM4yYa2g', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'atardecer' },
  { n: 2, title: 'Estoy de bajón', youtubeId: 'xMzIb41f_FI', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'lluvia' },
  { n: 3, title: 'Tu prioridad', youtubeId: '0Nm9Lr4OS0k', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'neon' },
  { n: 4, title: 'Nada me suele gustar', youtubeId: 'ePHQa5WiMAE', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'noche-clara' },
  { n: 5, title: 'No sé', youtubeId: 'k2aFUxACi6g', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'niebla' },
  { n: 6, title: '¿Y si no voy?', youtubeId: 'WqPRgOVvchY', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'amanecer' },
  { n: 7, title: 'Sigo de bajón', youtubeId: 'HxUzaSjiqw8', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'lluvia-fuerte' },
]

/** ¿Tiene dato real? (no vacío y sin "PENDIENTE") */
export const isAvailable = (value: string) => !!value && !value.includes(PENDING)

export type Platform = 'youtube' | 'spotify'

export function songAvailableOn(song: Song, platform: Platform) {
  return platform === 'youtube' ? isAvailable(song.youtubeId) : isAvailable(song.spotifyUri)
}
