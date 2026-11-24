import * as THREE from 'three'
import { palette } from '../data/palette'
import { songs, type Mood } from '../data/songs'
import { usePlayerStore } from '../store/usePlayerStore'

/**
 * Ambiente según la canción (DESIGN §8.5). Cada `mood` define el color de la
 * tira LED y del neón dominante, la intensidad de la lluvia, el cielo
 * (siempre de noche, con matices) y la niebla de la ciudad.
 * Sin música se usa 'base'. Las transiciones duran ~2 s.
 */
export interface MoodParams {
  led: string
  /** Color de los letreros que destacan con este mood */
  neon: string
  rain: number // 0..1
  skyTop: string
  skyMid: string
  skyHorizon: string
  haze: number // 0..1
  hazeColor: string
}

export type AmbienceMood = Mood | 'base'

export const MOODS: Record<AmbienceMood, MoodParams> = {
  base: { led: palette.neonCyan, neon: palette.neonCyan, rain: 0.35, skyTop: palette.nightDeep, skyMid: '#142257', skyHorizon: '#2b3f8f', haze: 0.25, hazeColor: '#22357a' },
  // Resto de naranja en el horizonte
  atardecer: { led: palette.orange, neon: palette.orange, rain: 0.1, skyTop: '#0d0f2e', skyMid: '#3a2a6b', skyHorizon: '#c2552c', haze: 0.25, hazeColor: '#5a3060' },
  lluvia: { led: palette.skyLight, neon: palette.neonCyan, rain: 0.7, skyTop: '#090d22', skyMid: '#151f4a', skyHorizon: '#24346e', haze: 0.45, hazeColor: '#26366e' },
  neon: { led: palette.neonPink, neon: palette.neonPink, rain: 0.3, skyTop: '#0e0b2a', skyMid: '#26185a', skyHorizon: '#4a1f6b', haze: 0.3, hazeColor: '#3a1f5e' },
  'noche-clara': { led: palette.neonCyan, neon: palette.neonCyan, rain: 0, skyTop: '#05081a', skyMid: '#122058', skyHorizon: '#2f4a9e', haze: 0.08, hazeColor: '#22357a' },
  niebla: { led: palette.skyLight, neon: palette.skyLight, rain: 0.15, skyTop: '#121a3e', skyMid: '#26336a', skyHorizon: '#3b4a8a', haze: 0.8, hazeColor: '#4a5a96' },
  // Un toque de azul claro
  amanecer: { led: palette.lampWarm, neon: palette.lampWarm, rain: 0.1, skyTop: '#101a48', skyMid: '#2a3d86', skyHorizon: '#6fa0e8', haze: 0.35, hazeColor: '#4a6ab0' },
  'lluvia-fuerte': { led: palette.tokyoBlue, neon: palette.neonCyan, rain: 1, skyTop: '#060918', skyMid: '#111a40', skyHorizon: '#1c2858', haze: 0.55, hazeColor: '#1f2c5e' },
}

/** Valores actuales (ya interpolados). Los consumidores los leen en useFrame. */
export const ambience = {
  led: new THREE.Color(MOODS.base.led),
  neon: new THREE.Color(MOODS.base.neon),
  rain: MOODS.base.rain,
  skyTop: new THREE.Color(MOODS.base.skyTop),
  skyMid: new THREE.Color(MOODS.base.skyMid),
  skyHorizon: new THREE.Color(MOODS.base.skyHorizon),
  haze: MOODS.base.haze,
  hazeColor: new THREE.Color(MOODS.base.hazeColor),
}

const target = {
  led: new THREE.Color(),
  neon: new THREE.Color(),
  skyTop: new THREE.Color(),
  skyMid: new THREE.Color(),
  skyHorizon: new THREE.Color(),
  hazeColor: new THREE.Color(),
}

/** Mood activo: el de la canción cargada (sonando o en pausa) o 'base'. */
export function currentMood(): AmbienceMood {
  const { current, status } = usePlayerStore.getState()
  if (current === null || status === 'idle' || status === 'ended') return 'base'
  return songs[current].mood
}

/**
 * Avanza la transición hacia el mood activo. Se llama una vez por frame
 * (AmbienceDriver). Constante de tiempo ~0.5 s → ~2 s para completarse.
 */
export function updateAmbience(delta: number) {
  const m = MOODS[currentMood()]
  const k = 1 - Math.exp(-delta / 0.5)
  target.led.set(m.led)
  target.neon.set(m.neon)
  target.skyTop.set(m.skyTop)
  target.skyMid.set(m.skyMid)
  target.skyHorizon.set(m.skyHorizon)
  target.hazeColor.set(m.hazeColor)
  ambience.led.lerp(target.led, k)
  ambience.neon.lerp(target.neon, k)
  ambience.skyTop.lerp(target.skyTop, k)
  ambience.skyMid.lerp(target.skyMid, k)
  ambience.skyHorizon.lerp(target.skyHorizon, k)
  ambience.hazeColor.lerp(target.hazeColor, k)
  ambience.rain += (m.rain - ambience.rain) * k
  ambience.haze += (m.haze - ambience.haze) * k
}
