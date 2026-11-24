import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sampleBeat } from '../player/beat'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { JP_FONT, makeCanvasTexture } from '../scene/canvasTexture'

interface Sign {
  text: string
  color: string
  vertical: boolean
  position: [number, number, number]
  height: number // metros
}

/**
 * Letreros de neón de la capa cercana. Solo nombres de canciones, el nombre
 * de Jokki y palabras inventadas: ninguna tienda real (DESIGN §3.5).
 * El parpadeo (y alguno "roto") llega en la fase 6.
 */
const SIGNS: Sign[] = [
  { text: 'ジョツキ', color: palette.neonPink, vertical: true, position: [-1.9, 1.45, -5.9], height: 0.85 },
  { text: '日本へ', color: palette.neonCyan, vertical: true, position: [1.55, 1.35, -5.9], height: 0.65 },
  { text: 'TU PRIORIDAD', color: palette.lampWarm, vertical: false, position: [0.25, 0.95, -5.9], height: 0.17 },
  { text: '夜ねこ', color: palette.orange, vertical: true, position: [-0.75, 1.2, -5.9], height: 0.55 },
  { text: 'NO SÉ', color: palette.neonCyan, vertical: false, position: [-1.3, 0.8, -5.9], height: 0.15 },
  { text: '夢の旅', color: palette.neonPink, vertical: true, position: [2.6, 1.25, -5.9], height: 0.6 },
]

function makeSignTexture(s: Sign) {
  const chars = [...s.text]
  const fontPx = 64
  const pad = 28
  const w = s.vertical ? fontPx + pad * 2 : Math.ceil(chars.length * fontPx * 0.68) + pad * 2
  const h = s.vertical ? chars.length * fontPx * 1.05 + pad * 2 : fontPx + pad * 2

  return makeCanvasTexture(w, h, (c) => {
    // Caja oscura con borde de neón
    c.fillStyle = 'rgba(11,16,38,0.92)'
    c.fillRect(4, 4, w - 8, h - 8)
    c.strokeStyle = s.color
    c.lineWidth = 4
    c.strokeRect(8, 8, w - 16, h - 16)

    c.fillStyle = '#ffffff'
    c.shadowColor = s.color
    c.shadowBlur = 14
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `bold ${fontPx}px ${JP_FONT}`
    if (s.vertical) {
      chars.forEach((ch, i) => c.fillText(ch, w / 2, pad + fontPx * 0.55 + i * fontPx * 1.05))
    } else {
      c.font = `bold ${fontPx * 0.9}px ${JP_FONT}`
      c.fillText(s.text, w / 2, h / 2)
    }
    // Tinte del color del neón sobre el texto blanco (núcleo blanco, halo de color)
    c.globalCompositeOperation = 'source-atop'
    c.globalAlpha = 0.35
    c.fillStyle = s.color
    c.fillRect(0, 0, w, h)
    c.globalAlpha = 1
    c.globalCompositeOperation = 'source-over'
  })
}

const BASE = 1.8

function NeonSign({ sign, index }: { sign: Sign; index: number }) {
  const texture = useMemo(() => makeSignTexture(sign), [sign])
  useEffect(() => () => texture.dispose(), [texture])
  const aspect = texture.image.width / texture.image.height
  const material = useRef<THREE.MeshBasicMaterial>(null)

  // Pulso al ritmo (§8.4): letreros alternos reaccionan a golpes pares/impares
  useFrame(() => {
    const m = material.current
    if (!m) return
    const b = sampleBeat()
    const boost = b.energy * b.pulse * (index % 2 ? 0.9 : 0.6)
    m.color.setScalar(BASE + boost)
  })

  return (
    <mesh position={sign.position}>
      <planeGeometry args={[sign.height * aspect, sign.height]} />
      <meshBasicMaterial ref={material} map={texture} color={[BASE, BASE, BASE]} transparent depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  )
}

export function NeonSigns() {
  return (
    <group>
      {SIGNS.map((s, i) => (
        <NeonSign key={s.text} sign={s} index={i} />
      ))}
    </group>
  )
}
