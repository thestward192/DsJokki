import { useSettingsStore } from '../store/useSettingsStore'

/**
 * Efectos de sonido sintetizados con Web Audio (sin archivos ni librerías).
 * El AudioContext se crea en el primer uso, que siempre sigue a un gesto
 * del usuario (clic/tecla), así los navegadores dejan reproducir.
 */
let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  if (!useSettingsStore.getState().sfx) return null
  try {
    if (!ctx) ctx = new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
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

export const sfx = {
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
  /** Melodía corta de encendido, original (arpegio ascendente 8-bit) */
  boot() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]
    notes.forEach((f, i) => tone(f, i * 0.09, 0.14, 'square', 0.05))
    tone(1567.98, notes.length * 0.09, 0.4, 'triangle', 0.06)
  },
}
