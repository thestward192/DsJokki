import { palette } from '../data/palette'
import { makeCanvasTexture } from '../scene/canvasTexture'
import { pick, range, seededRandom } from '../scene/random'

export interface SkylineOptions {
  seed: number
  width: number // px del canvas
  height: number
  /** Colores de fachada (de más oscuro a más claro) */
  facades: string[]
  /** Altura mínima/máxima de los edificios, en fracción del alto del canvas */
  minH: number
  maxH: number
  /** Ancho mínimo/máximo de los edificios, en px */
  minW: number
  maxW: number
  /** Proporción de ventanas encendidas */
  litRatio: number
  windowSize: [number, number]
  /** Niebla en la base (0 = nada) */
  haze: number
  hazeColor: string
}

/** Ventana que se enciende y apaga sola (se dibuja apagada en la textura). */
export interface WindowToggle {
  x: number
  y: number
  w: number
  h: number
  on: string
  off: string
}

const LIT = [palette.lampWarm, palette.lampWarm, '#ffe2a8', palette.skyLight, '#ffffff']

/**
 * Dibuja una fila de edificios con ventanas encendidas en un canvas
 * transparente. Cada capa de la ciudad es UN plano con esta textura
 * (1 draw call por capa): barato en móvil y con parallax real por profundidad.
 */
export function makeSkylineTexture(o: SkylineOptions, toggleCount = 0) {
  const candidates: WindowToggle[] = []
  const texture = makeCanvasTexture(o.width, o.height, (c, w, h) => {
    const rng = seededRandom(o.seed)
    let x = -10
    while (x < w) {
      const bw = range(rng, o.minW, o.maxW)
      const bh = range(rng, o.minH, o.maxH) * h
      const top = h - bh
      const facade = pick(rng, o.facades)
      c.fillStyle = facade
      c.fillRect(x, top, bw, bh)

      // Remates de azotea: escalón o antena
      const roof = rng()
      if (roof < 0.3) {
        c.fillRect(x + bw * 0.25, top - bh * 0.06, bw * 0.5, bh * 0.06)
      } else if (roof < 0.5) {
        c.fillRect(x + bw / 2 - 1, top - 24, 2, 24)
        c.fillStyle = '#ff3b3b' // luz de aviso
        c.fillRect(x + bw / 2 - 2, top - 26, 4, 4)
      }

      // Ventanas
      const [ww, wh] = o.windowSize
      const gapX = ww * 1.8
      const gapY = wh * 1.9
      const cols = Math.max(1, Math.floor((bw - 8) / gapX))
      const offX = x + (bw - cols * gapX) / 2 + (gapX - ww) / 2
      const ratio = o.litRatio * range(rng, 0.4, 1.4)
      const tint = pick(rng, LIT)
      for (let wy = top + 10; wy < h - 6; wy += gapY) {
        for (let i = 0; i < cols; i++) {
          if (rng() < ratio) {
            c.fillStyle = rng() < 0.75 ? tint : pick(rng, LIT)
            c.globalAlpha = range(rng, 0.55, 1)
            c.fillRect(offX + i * gapX, wy, ww, wh)
          } else if (wy < h * 0.85) {
            // Apagada: candidata a encenderse sola (no en la base, tapada por la niebla)
            candidates.push({ x: offX + i * gapX, y: wy, w: ww, h: wh, on: tint, off: facade })
          }
        }
      }
      c.globalAlpha = 1
      x += bw + range(rng, 0, o.minW * 0.4)
    }

    // Niebla en la base: se pinta solo sobre lo ya dibujado (source-atop)
    if (o.haze > 0) {
      c.globalCompositeOperation = 'source-atop'
      const g = c.createLinearGradient(0, h * 0.45, 0, h)
      g.addColorStop(0, 'rgba(0,0,0,0)')
      g.addColorStop(1, o.hazeColor)
      c.globalAlpha = o.haze
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      c.globalAlpha = 1
      c.globalCompositeOperation = 'source-over'
    }
  })
  // Elegir al azar (con la misma semilla) las ventanas que parpadearán
  const r = seededRandom(o.seed + 99)
  const toggles: WindowToggle[] = []
  while (toggles.length < toggleCount && candidates.length) {
    toggles.push(candidates.splice(Math.floor(r() * candidates.length), 1)[0])
  }
  return { texture, toggles }
}
