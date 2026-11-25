import { ambience } from '../scene/ambience'
import { usePlayerStore } from '../store/usePlayerStore'
import { useSettingsStore } from '../store/useSettingsStore'
import { getAudioContext } from './sfx'

/**
 * Sonido ambiente (DESIGN §5.4), sintetizado con Web Audio (sin archivos):
 *  - lluvia: ruido blanco filtrado, su volumen sigue la lluvia del mood
 *  - ciudad lejana: ruido marrón muy grave
 *  - tren: un "rumor" que sube y baja cuando cruza (lo dispara Train.tsx)
 * Solo empieza tras el primer gesto del usuario y baja cuando suena música.
 */
let master: GainNode | null = null
let rainGain: GainNode | null = null
let trainGain: GainNode | null = null
let started = false
let timer = 0

function noiseBuffer(a: AudioContext, seconds: number, brown = false) {
  const buf = a.createBuffer(1, a.sampleRate * seconds, a.sampleRate)
  const d = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1
    if (brown) {
      last = (last + 0.02 * w) / 1.02
      d[i] = last * 3.5
    } else d[i] = w
  }
  return buf
}

function loop(a: AudioContext, buffer: AudioBuffer, filter: BiquadFilterNode, gain: GainNode) {
  const src = a.createBufferSource()
  src.buffer = buffer
  src.loop = true
  src.connect(filter).connect(gain).connect(master!)
  src.start()
}

function update() {
  const a = getAudioContext()
  if (!a || !master || !rainGain) return
  const on = useSettingsStore.getState().ambient
  const music = usePlayerStore.getState().status === 'playing'
  const target = on ? (music ? 0.3 : 1) : 0
  master.gain.setTargetAtTime(target, a.currentTime, 0.4)
  // Lluvia suave de fondo: antes abrumaba (0.012 + 0.05); ahora ~40 % de eso
  rainGain.gain.setTargetAtTime(0.005 + ambience.rain * 0.02, a.currentTime, 0.8)
}

/** Llamar una vez; arranca con el primer gesto del usuario. */
export function initAmbientSound() {
  if (started) return
  const start = () => {
    if (started) return
    const a = getAudioContext()
    if (!a) return
    started = true
    master = a.createGain()
    master.gain.value = 0
    master.connect(a.destination)

    // Lluvia
    const rf = a.createBiquadFilter()
    rf.type = 'bandpass'
    rf.frequency.value = 1400
    rf.Q.value = 0.4
    rainGain = a.createGain()
    rainGain.gain.value = 0.012
    loop(a, noiseBuffer(a, 3), rf, rainGain)

    // Ciudad lejana
    const cf = a.createBiquadFilter()
    cf.type = 'lowpass'
    cf.frequency.value = 220
    const cityGain = a.createGain()
    cityGain.gain.value = 0.05
    loop(a, noiseBuffer(a, 4, true), cf, cityGain)

    // Tren (silencio hasta que cruza)
    const tf = a.createBiquadFilter()
    tf.type = 'lowpass'
    tf.frequency.value = 120
    trainGain = a.createGain()
    trainGain.gain.value = 0
    loop(a, noiseBuffer(a, 4, true), tf, trainGain)

    update()
    timer = window.setInterval(update, 500)
    useSettingsStore.subscribe(update)
    usePlayerStore.subscribe(update)
  }
  window.addEventListener('pointerdown', start, { once: true })
  window.addEventListener('keydown', start, { once: true })
}

/** El tren cruza: el rumor sube y baja durante `seconds`. */
export function trainPassing(seconds: number) {
  const a = getAudioContext()
  if (!a || !trainGain || !started) return
  const t = a.currentTime
  trainGain.gain.cancelScheduledValues(t)
  trainGain.gain.setValueAtTime(0, t)
  trainGain.gain.linearRampToValueAtTime(0.12, t + seconds * 0.45)
  trainGain.gain.linearRampToValueAtTime(0, t + seconds)
}

export function stopAmbientSound() {
  window.clearInterval(timer)
}
