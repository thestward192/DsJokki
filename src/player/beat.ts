import { useEffect, type RefObject } from 'react'
import { songs } from '../data/songs'
import { livePosition, usePlayerStore } from '../store/usePlayerStore'

/**
 * Pulsos de ritmo (DESIGN §8.4). Los iframes de YouTube/Spotify no dejan
 * leer el audio, así que se simula con el BPM de cada canción sincronizado
 * con la posición que reporta el reproductor.
 *
 * `BeatSource` tiene dos implementaciones:
 *  - ClockBeatSource: reloj por BPM (la que se usa ahora).
 *  - AnalyserBeatSource: Web Audio AnalyserNode, lista para cuando haya MP3
 *    propios. Basta con cambiar `setBeatSource(...)`.
 */
export interface BeatFrame {
  /** 0 → 1 dentro del pulso actual (0 = golpe) */
  phase: number
  /** Envolvente del golpe: 1 en el golpe y cae rápido a 0 */
  pulse: number
  /** Intensidad general 0..1 (0 = no suena nada) */
  energy: number
  /** Número de pulso desde el inicio (para alternar movimientos) */
  beat: number
}

export interface BeatSource {
  sample(): BeatFrame
}

const SILENT: BeatFrame = { phase: 0, pulse: 0, energy: 0, beat: 0 }
/** BPM 0 = pendiente: pulso suave genérico (decisión en DECISIONES.md) */
const FALLBACK_BPM = 80
const FALLBACK_ENERGY = 0.35

export class ClockBeatSource implements BeatSource {
  sample(): BeatFrame {
    const { status, current } = usePlayerStore.getState()
    if (status !== 'playing' || current === null) return SILENT
    const bpm = songs[current].bpm || FALLBACK_BPM
    const beats = (livePosition() * bpm) / 60
    const phase = beats - Math.floor(beats)
    return { phase, pulse: Math.exp(-phase * 6), energy: songs[current].bpm ? 1 : FALLBACK_ENERGY, beat: Math.floor(beats) }
  }
}

/**
 * Para audio propio (MP3): analiza graves con un AnalyserNode y detecta
 * golpes cuando la energía supera su media reciente.
 * Uso futuro: `setBeatSource(new AnalyserBeatSource(audioCtx, mediaElementSource))`.
 */
export class AnalyserBeatSource implements BeatSource {
  private analyser: AnalyserNode
  private data: Uint8Array<ArrayBuffer>
  private avg = 0
  private lastHit = 0
  private interval = 500
  private count = 0

  constructor(ctx: AudioContext, input: AudioNode) {
    this.analyser = ctx.createAnalyser()
    this.analyser.fftSize = 512
    input.connect(this.analyser)
    this.data = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount))
  }

  sample(): BeatFrame {
    this.analyser.getByteFrequencyData(this.data)
    let bass = 0
    const bins = 12 // ~0-250 Hz
    for (let i = 0; i < bins; i++) bass += this.data[i]
    bass /= bins * 255
    this.avg = this.avg * 0.95 + bass * 0.05
    const now = performance.now()
    if (bass > this.avg * 1.35 && now - this.lastHit > 250) {
      this.interval = Math.min(1200, Math.max(300, now - this.lastHit))
      this.lastHit = now
      this.count++
    }
    const phase = Math.min(1, (now - this.lastHit) / this.interval)
    return { phase, pulse: Math.exp(-phase * 6), energy: Math.min(1, bass * 2), beat: this.count }
  }
}

let source: BeatSource = new ClockBeatSource()
export const setBeatSource = (s: BeatSource) => {
  source = s
}

/** Muestra del pulso actual (llamar en useFrame o requestAnimationFrame). */
export const sampleBeat = (): BeatFrame => source.sample()

/**
 * Para la interfaz HTML: escribe --beat (0..1) en el elemento en cada frame,
 * así el CSS anima al ritmo sin re-renderizar React.
 */
export function useBeatCss(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    let raf = 0
    const loop = () => {
      const b = sampleBeat()
      ref.current?.style.setProperty('--beat', (b.pulse * b.energy).toFixed(3))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [ref])
}
