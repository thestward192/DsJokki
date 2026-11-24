import { palette } from '../../data/palette'
import { JP_FONT, makeCanvasTexture } from '../../scene/canvasTexture'
import { SECRET_HINT } from '../../data/secret'

/**
 * Portada provisional del disco dibujada en canvas (la real, cover.jpg,
 * está PENDIENTE). Se reutiliza en el vinilo y en la lata.
 */
export function drawCover(c: CanvasRenderingContext2D, w: number, h: number) {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, palette.tokyoBlue)
  g.addColorStop(1, palette.nightDeep)
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  c.fillStyle = palette.orange
  c.beginPath()
  c.arc(w / 2, h * 0.43, w * 0.2, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = palette.nightDeep
  for (let i = 0; i < 10; i++) {
    const bw = w / 10
    const bh = h * (0.18 + ((i * 37) % 23) / 100)
    c.fillRect(i * bw, h * 0.75 - bh + h * 0.25 - h * 0.12, bw - 2, bh + h)
  }
  c.fillStyle = palette.white
  c.textAlign = 'center'
  c.font = `bold ${Math.round(w * 0.09)}px ${JP_FONT}`
  c.fillText('ジョツキ', w / 2, h * 0.14)
  c.font = `bold ${Math.round(w * 0.055)}px sans-serif`
  c.fillText('SOLO NECESITABA IR A JAPÓN', w / 2, h * 0.93)
}

export const coverTexture = () => makeCanvasTexture(256, 256, drawCover)

/** Lata: envoltorio cilíndrico (se repite alrededor). Marca inventada. */
export const canTexture = () =>
  makeCanvasTexture(512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, palette.tokyoBlue)
    g.addColorStop(1, palette.nightDeep)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    // Sol naranja del disco
    c.fillStyle = palette.orange
    c.beginPath()
    c.arc(w * 0.3, h * 0.45, h * 0.22, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = palette.white
    c.textAlign = 'center'
    c.font = `bold 46px ${JP_FONT}`
    c.fillText('ジョツキ', w * 0.72, h * 0.38)
    c.font = 'bold 30px sans-serif'
    c.fillText('SODA', w * 0.72, h * 0.6)
    c.font = `22px ${JP_FONT}`
    c.fillStyle = palette.skyLight
    c.fillText('日本サイダー', w * 0.72, h * 0.78)
    // Franjas
    c.fillStyle = palette.neonPink
    c.fillRect(0, h * 0.9, w, h * 0.04)
  })

/** Tapa del ramen instantáneo. */
export const ramenLidTexture = () =>
  makeCanvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#f4efe2'
    c.beginPath()
    c.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#c8322a'
    c.beginPath()
    c.arc(w / 2, h / 2, w * 0.36, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = palette.white
    c.textAlign = 'center'
    c.font = 'bold 44px "Arial Black", sans-serif'
    c.fillText('JOKKI', w / 2, h / 2 + 4)
    c.font = `bold 26px ${JP_FONT}`
    c.fillText('ラーメン', w / 2, h / 2 + 40)
  })

/** Lateral del vaso de ramen. */
export const ramenSideTexture = () =>
  makeCanvasTexture(512, 128, (c, w, h) => {
    c.fillStyle = '#f4efe2'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#c8322a'
    c.fillRect(0, h * 0.15, w, h * 0.12)
    c.fillRect(0, h * 0.78, w, h * 0.08)
    c.fillStyle = palette.nightDeep
    c.textAlign = 'center'
    c.font = `bold 42px ${JP_FONT}`
    for (let i = 0; i < 3; i++) c.fillText('ラーメン', (i + 0.5) * (w / 3), h * 0.66)
  })

/**
 * Billete de avión (aerolínea inventada). El "localizador" de la reserva es
 * la pista de la combinación secreta (fase 10).
 */
export const ticketTexture = () =>
  makeCanvasTexture(512, 220, (c, w, h) => {
    c.fillStyle = '#f7f3ea'
    c.fillRect(0, 0, w, h)
    c.fillStyle = palette.tokyoBlue
    c.fillRect(0, 0, w, 44)
    c.fillStyle = palette.white
    c.font = 'bold 24px sans-serif'
    c.fillText('JOKKI AIR · TARJETA DE EMBARQUE', 16, 30)
    c.fillStyle = palette.nightDeep
    c.font = '16px sans-serif'
    c.fillText('PASAJERO', 16, 74)
    c.fillText('DESTINO', 16, 134)
    c.fillText('VUELO', 300, 74)
    c.fillText('ASIENTO', 300, 134)
    c.font = 'bold 28px sans-serif'
    c.fillText('JOKKI', 16, 104)
    c.fillText('TOKIO (NRT)', 16, 164)
    c.fillText('JK 333', 300, 104)
    c.fillText('07A', 300, 164)
    // Trepado (línea de corte) y código de barras
    c.setLineDash([6, 6])
    c.strokeStyle = palette.silverDark
    c.beginPath()
    c.moveTo(w - 96, 50)
    c.lineTo(w - 96, h - 10)
    c.stroke()
    c.setLineDash([])
    for (let x = w - 84; x < w - 12; x += 4) {
      c.fillRect(x, 60, (x * 7) % 3 === 0 ? 3 : 1, 120)
    }
    c.fillStyle = palette.orange
    c.font = `bold 20px ${JP_FONT}`
    c.fillText('日本へ', 16, 204)
    // Pista del secreto, escrita pequeña como un localizador de reserva
    c.fillStyle = palette.tokyoBlue
    c.font = 'bold 15px monospace'
    c.fillText(SECRET_HINT, 120, 204)
  })

/** Stickers (los mismos motivos que la tienda; provisionales). */
export const stickerTexture = (kind: 'gato' | 'estrella' | 'sol') =>
  makeCanvasTexture(128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    const cx = w / 2
    const cy = h / 2
    // Borde blanco de sticker troquelado
    c.fillStyle = '#ffffff'
    c.beginPath()
    c.arc(cx, cy, 60, 0, Math.PI * 2)
    c.fill()
    if (kind === 'sol') {
      c.fillStyle = palette.orange
      c.beginPath()
      c.arc(cx, cy, 52, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = palette.white
      c.textAlign = 'center'
      c.font = `bold 40px ${JP_FONT}`
      c.fillText('日本', cx, cy + 14)
    } else if (kind === 'estrella') {
      c.fillStyle = palette.neonPink
      c.beginPath()
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 22 : 52
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2
        c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
      }
      c.fill()
    } else {
      c.fillStyle = palette.tokyoBlue
      c.beginPath()
      c.arc(cx, cy, 52, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#ffffff'
      c.beginPath()
      c.arc(cx, cy + 8, 28, 0, Math.PI * 2)
      c.moveTo(cx - 26, cy - 2)
      c.lineTo(cx - 18, cy - 32)
      c.lineTo(cx - 4, cy - 18)
      c.moveTo(cx + 26, cy - 2)
      c.lineTo(cx + 18, cy - 32)
      c.lineTo(cx + 4, cy - 18)
      c.fill()
      c.fillStyle = palette.nightDeep
      c.fillRect(cx - 12, cy + 2, 6, 8)
      c.fillRect(cx + 6, cy + 2, 6, 8)
    }
  })

/** Post-it con una frase (frases de relleno: PENDIENTE de las letras reales). */
export const postItTexture = (text: string, color: string) =>
  makeCanvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = color
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'rgba(0,0,0,0.08)'
    c.fillRect(0, 0, w, 14)
    c.fillStyle = '#1a1f3d'
    c.font = '15px "Comic Sans MS", "Segoe Print", cursive'
    const words = text.split(' ')
    let line = ''
    let y = 36
    for (const word of words) {
      const test = line ? `${line} ${word}` : word
      if (c.measureText(test).width > w - 16 && line) {
        c.fillText(line, 8, y)
        line = word
        y += 20
      } else line = test
    }
    c.fillText(line, 8, y)
  })
