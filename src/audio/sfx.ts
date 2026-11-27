import { useSettingsStore } from '../store/useSettingsStore'

/**
 * Efectos de sonido sintetizados con Web Audio (sin archivos ni librerías).
 * El AudioContext se crea en el primer uso, que siempre sigue a un gesto
 * del usuario (clic/tecla), así los navegadores dejan reproducir.
 */
let ctx: AudioContext | null = null

/** AudioContext compartido (efectos + ambiente). Crear solo tras un gesto. */
export function getAudioContext(): AudioContext | null {
  try {
    if (!ctx) ctx = new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function audio(): AudioContext | null {
  if (!useSettingsStore.getState().sfx) return null
  return getAudioContext()
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'square', gain = 0.06) {
  const a = audio()
  if (!a) return
  const t = a.currentTime + start
  const osc = a.createOscillator()
  const g = a.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(gain, t + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(g).connect(a.destination)
  osc.start(t)
  osc.stop(t + dur + 0.02)
}

/** Ruido blanco filtrado (lata abriéndose) */
function noise(start: number, dur: number, freq: number, gain = 0.08) {
  const a = audio()
  if (!a) return
  const t = a.currentTime + start
  const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const src = a.createBufferSource()
  src.buffer = buffer
  const filter = a.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = freq
  filter.Q.value = 0.8
  const g = a.createGain()
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(filter).connect(g).connect(a.destination)
  src.start(t)
}

export const sfx = {
  /** Lata: clic de la anilla + "pssst" */
  can() {
    tone(2200, 0, 0.02, 'square', 0.04)
    noise(0.02, 0.45, 3500, 0.12)
  },
  /** Saltito (gashapon) */
  boing() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    const o = a.createOscillator()
    const g = a.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime(300, t)
    o.frequency.exponentialRampToValueAtTime(900, t + 0.12)
    o.frequency.exponentialRampToValueAtTime(400, t + 0.25)
    g.gain.setValueAtTime(0.07, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
    o.connect(g).connect(a.destination)
    o.start(t)
    o.stop(t + 0.32)
  },
  /** Clic mecánico de botón */
  button() {
    tone(1400, 0, 0.035, 'square', 0.035)
  },
  /** "Bip" de cursor (se usará en JOKKI OS) */
  cursor() {
    tone(880, 0, 0.05, 'square', 0.04)
  },
  /** Confirmar */
  confirm() {
    tone(988, 0, 0.06)
    tone(1319, 0.06, 0.09)
  },
  /** Tapa abriéndose / cerrándose */
  hinge(open: boolean) {
    tone(open ? 220 : 330, 0, 0.08, 'triangle', 0.08)
    tone(open ? 330 : 220, 0.07, 0.1, 'triangle', 0.08)
  },
  /** Fanfarria de secreto desbloqueado (original) */
  secret() {
    const notes = [659.25, 783.99, 987.77, 1318.5, 987.77, 1318.5, 1567.98]
    notes.forEach((f, i) => tone(f, i * 0.08, 0.12, 'square', 0.05))
    tone(2093, notes.length * 0.08, 0.5, 'triangle', 0.06)
  },
  /** Melodía corta de encendido, original (arpegio ascendente 8-bit) */
  boot() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]
    notes.forEach((f, i) => tone(f, i * 0.09, 0.14, 'square', 0.05))
    tone(1567.98, notes.length * 0.09, 0.4, 'triangle', 0.06)
  },
}

/** Sonidos del juego de Pamaru (8-bit, originales). */
export const gameSfx = {
  /** Cambio de las plataformas al ritmo (tic suave) */
  tick() {
    tone(1318.5, 0, 0.03, 'triangle', 0.025)
  },
  jump() {
    const a = audio()
    if (!a) return
    tone(392, 0, 0.06, 'square', 0.04)
    tone(587.33, 0.04, 0.08, 'square', 0.035)
  },
  puff() {
    tone(220, 0, 0.08, 'triangle', 0.05)
    noise(0, 0.08, 1200, 0.03)
  },
  eco() {
    tone(880, 0, 0.05, 'square', 0.035)
    tone(660, 0.04, 0.05, 'square', 0.035)
    noise(0, 0.15, 2500, 0.04)
  },
  stomp() {
    tone(110, 0, 0.12, 'square', 0.06)
    noise(0, 0.12, 400, 0.08)
  },
  note() {
    tone(1046.5, 0, 0.06, 'square', 0.04)
    tone(1567.98, 0.05, 0.12, 'square', 0.04)
  },
  hurt() {
    tone(330, 0, 0.08, 'sawtooth', 0.05)
    tone(220, 0.07, 0.14, 'sawtooth', 0.05)
  },
  poof() {
    noise(0, 0.18, 900, 0.07)
    tone(523.25, 0, 0.05, 'triangle', 0.04)
  },
  checkpoint() {
    ;[523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.06, 0.1, 'triangle', 0.05))
  },
  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5]
    notes.forEach((f, i) => tone(f, i * 0.09, 0.14, 'square', 0.045))
  },
  lose() {
    ;[392, 349.23, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.14, 0.2, 'triangle', 0.05))
  },
}
