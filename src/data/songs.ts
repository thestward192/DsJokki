// DESIGN §8.1. Los IDs y los BPM se rellenan después; la app debe funcionar
// aunque falten (se muestra "Próximamente").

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
  youtubePlaylistId: 'PENDIENTE',
}

export const songs: Song[] = [
  { n: 1, title: 'Solo necesitaba ir a Japón', youtubeId: 'PENDIENTE', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'atardecer' },
  { n: 2, title: 'Estoy de bajón', youtubeId: 'PENDIENTE', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'lluvia' },
  { n: 3, title: 'Tu prioridad', youtubeId: 'PENDIENTE', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'neon' },
  { n: 4, title: 'Nada me suele gustar', youtubeId: 'PENDIENTE', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'noche-clara' },
  { n: 5, title: 'No sé', youtubeId: 'PENDIENTE', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'niebla' },
  { n: 6, title: '¿Y si no voy?', youtubeId: 'PENDIENTE', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'amanecer' },
  { n: 7, title: 'Sigo de bajón', youtubeId: 'PENDIENTE', spotifyUri: 'spotify:track:PENDIENTE', bpm: 0, mood: 'lluvia-fuerte' },
]

/** ¿Tiene dato real? (no vacío y sin "PENDIENTE") */
export const isAvailable = (value: string) => !!value && !value.includes(PENDING)

export type Platform = 'youtube' | 'spotify'

export function songAvailableOn(song: Song, platform: Platform) {
  return platform === 'youtube' ? isAvailable(song.youtubeId) : isAvailable(song.spotifyUri)
}
