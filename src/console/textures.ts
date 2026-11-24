import * as THREE from 'three'
import { palette } from '../data/palette'
import { JP_FONT, makeCanvasTexture } from '../scene/canvasTexture'
import { seededRandom } from '../scene/random'

/**
 * Textura metálica cepillada en grises claros. Se multiplica por el color de
 * carcasa elegido en AJUSTES, así un único mapa sirve para todos los colores.
 * Incluye el degradado plata (§3.2) y un pequeño rayón de uso (§6.1).
 */
export function makeBrushedTexture() {
  return makeCanvasTexture(512, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(1, '#c2c6cd')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    const rng = seededRandom(3)
    for (let i = 0; i < 900; i++) {
      const y = rng() * h
      c.strokeStyle = rng() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(120,126,138,0.12)'
      c.lineWidth = 1
      c.beginPath()
      c.moveTo(rng() * w * 0.3, y)
      c.lineTo(w * (0.6 + rng() * 0.4), y + (rng() - 0.5) * 2)
      c.stroke()
    }
    // Rayón de uso
    c.strokeStyle = 'rgba(90,96,108,0.55)'
    c.lineWidth = 1.5
    c.beginPath()
    c.moveTo(w * 0.7, h * 0.78)
    c.quadraticCurveTo(w * 0.78, h * 0.74, w * 0.86, h * 0.76)
    c.stroke()
  })
}

/**
 * Cara exterior de la tapa: logo "JOKKI POCKET" (diseño propio) y el
 * sticker del gato pegado en una esquina. Fondo transparente: va encima
 * del metal.
 */
export function makeLidDecalTexture() {
  return makeCanvasTexture(512, 360, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    // Logo
    c.textAlign = 'center'
    c.fillStyle = 'rgba(40,48,72,0.85)'
    c.font = 'bold 54px "Arial Black", Arial, sans-serif'
    c.fillText('JOKKI', w / 2, h / 2 + 4)
    c.font = 'bold 22px Arial, sans-serif'
    c.fillText('P O C K E T', w / 2, h / 2 + 36)
    c.strokeStyle = 'rgba(40,48,72,0.6)'
    c.lineWidth = 3
    c.strokeRect(w / 2 - 150, h / 2 - 60, 300, 112)

    // Sticker del gato (esquina inferior izquierda, algo girado)
    c.save()
    c.translate(84, h - 84)
    c.rotate(-0.25)
    c.fillStyle = '#ffffff'
    c.beginPath()
    c.arc(0, 0, 50, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = palette.orange
    c.beginPath()
    c.arc(0, 0, 43, 0, Math.PI * 2)
    c.fill()
    // Cabeza
    c.fillStyle = '#ffffff'
    c.beginPath()
    c.arc(0, 6, 24, 0, Math.PI * 2)
    c.moveTo(-22, -4)
    c.lineTo(-16, -30)
    c.lineTo(-4, -16)
    c.moveTo(22, -4)
    c.lineTo(16, -30)
    c.lineTo(4, -16)
    c.fill()
    c.fillStyle = palette.nightDeep
    c.fillRect(-11, 2, 5, 7)
    c.fillRect(6, 2, 5, 7)
    c.restore()
  })
}

/** Rejilla de altavoz: puntos oscuros sobre transparente. */
export function makeGrilleTexture() {
  return makeCanvasTexture(64, 96, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    c.fillStyle = 'rgba(30,34,48,0.85)'
    for (let y = 8; y < h; y += 12) for (let x = 8; x < w; x += 12) {
      c.beginPath()
      c.arc(x, y, 3, 0, Math.PI * 2)
      c.fill()
    }
  })
}

/** Letra serigrafiada sobre un botón (A, B, X, Y). */
export function makeLetterTexture(letter: string) {
  return makeCanvasTexture(64, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    c.fillStyle = 'rgba(244,247,255,0.92)'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 40px Arial, sans-serif'
    c.fillText(letter, w / 2, h / 2 + 2)
  })
}

/** Rótulos pequeños START / SELECT / POWER impresos en la carcasa. */
export function makeLabelTexture(text: string) {
  return makeCanvasTexture(128, 32, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    c.fillStyle = 'rgba(40,48,72,0.8)'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 18px Arial, sans-serif'
    c.fillText(text, w / 2, h / 2)
  })
}

// ───────────────────────── Pantallas ─────────────────────────

export type ScreenFrame = 'off' | 'flash' | 'logo'

/**
 * Pantallas dibujadas a baja resolución con filtrado "nearest" para el look
 * pixelado. En la fase 4 la interfaz real (HTML) se monta encima.
 */
export function makeScreenCanvas() {
  const tex = makeCanvasTexture(128, 96, () => {}, { pixelated: true })
  return tex
}

export function drawScreen(tex: THREE.CanvasTexture, which: 'top' | 'bottom', frame: ScreenFrame) {
  const canvas = tex.image as HTMLCanvasElement
  const c = canvas.getContext('2d')!
  const { width: w, height: h } = canvas
  c.imageSmoothingEnabled = false

  if (frame === 'off') {
    c.fillStyle = '#070a18'
    c.fillRect(0, 0, w, h)
    // Reflejo diagonal tenue
    const g = c.createLinearGradient(0, 0, w, h)
    g.addColorStop(0.3, 'rgba(156,201,255,0)')
    g.addColorStop(0.45, 'rgba(156,201,255,0.10)')
    g.addColorStop(0.6, 'rgba(156,201,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  } else if (frame === 'flash') {
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, w, h)
  } else {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, palette.nightDeep)
    g.addColorStop(1, palette.midnight)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    if (which === 'top') {
      c.fillStyle = palette.orange
      c.font = 'bold 30px "Courier New", monospace'
      c.fillText('JOKKI', w / 2 + 1, h / 2 - 3)
      c.fillStyle = palette.white
      c.fillText('JOKKI', w / 2, h / 2 - 4)
      c.font = `bold 11px ${JP_FONT}`
      c.fillStyle = palette.skyLight
      c.fillText('ジョツキ', w / 2, h / 2 + 18)
    } else {
      c.fillStyle = palette.skyLight
      c.font = 'bold 12px "Courier New", monospace'
      c.fillText('JOKKI POCKET', w / 2, h / 2 - 6)
      c.fillStyle = palette.white
      c.font = '9px "Courier New", monospace'
      c.fillText('JOKKI OS · cargando…', w / 2, h / 2 + 12)
    }
  }
  tex.needsUpdate = true
}
