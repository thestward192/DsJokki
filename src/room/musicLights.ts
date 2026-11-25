import * as THREE from 'three'
import type { BeatFrame } from '../player/beat'
import { useConsoleStore } from '../store/useConsoleStore'
import { usePlayerStore } from '../store/usePlayerStore'

/**
 * Modo "música" de las luces LED: cuando suena una canción y estás fuera de
 * la consola (viendo la habitación), las tiras recorren colores despacio y
 * laten con fuerza al ritmo. Al parar la música o al entrar en la consola
 * vuelven a su color tranquilo (el del mood). `mix` se suaviza para que el
 * cambio sea un fundido, no un salto.
 */
export function musicActive() {
  return usePlayerStore.getState().status === 'playing' && useConsoleStore.getState().state === 'closed'
}

const tmp = new THREE.Color()

/** Suaviza el paso entre modo tranquilo (0) y modo música (1). */
export function dampMix(mix: number, delta: number, reduced: boolean) {
  const target = musicActive() ? 1 : 0
  return reduced ? target : THREE.MathUtils.damp(mix, target, 2.5, delta)
}

/**
 * Escribe en `out` el color del LED: `calm` en reposo; con música, un color
 * que gira por el círculo cromático (cambia un poco en cada golpe).
 * Devuelve el multiplicador de brillo extra por el pulso.
 */
export function musicColor(out: THREE.Color, calm: THREE.Color, mix: number, time: number, beat: BeatFrame, reduced: boolean) {
  if (mix <= 0.001) {
    out.copy(calm)
    return 0
  }
  const hue = reduced ? 0.8 : (time * 0.04 + beat.beat * 0.07) % 1
  tmp.setHSL(hue, 0.85, 0.6)
  out.copy(calm).lerp(tmp, mix)
  return reduced ? 0 : mix * beat.pulse * Math.max(beat.energy, 0.5)
}
