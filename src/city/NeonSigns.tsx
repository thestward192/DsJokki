import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sampleBeat } from '../player/beat'
import { ambience } from '../scene/ambience'
import { useAppStore } from '../store/useAppStore'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { JP_FONT, makeCanvasTexture } from '../scene/canvasTexture'

interface Sign {
  text: string
  color: string
  vertical: boolean
  position: [number, number, number]
  height: number // metros
  /** Letrero "roto": parpadeo irregular (DESIGN §5.3) */
  broken?: boolean
}

/**
 * Letreros de neón de la capa cercana. Solo nombres de canciones, el nombre
 * de Jokki y palabras inventadas: ninguna tienda real (DESIGN §3.5).
 * Zumban un poco, uno está "roto" y el del color del mood destaca.
 */
const SIGNS: Sign[] = [
  { text: 'ジョツキ', color: palette.neonPink, vertical: true, position: [-1.9, 1.45, -5.9], height: 0.85 },
  { text: '日本へ', color: palette.neonCyan, vertical: true, position: [1.55, 1.35, -5.9], height: 0.65 },
  { text: 'TU PRIORIDAD', color: palette.lampWarm, vertical: false, position: [0.25, 0.95, -5.9], height: 0.17 },
  { text: '夜ねこ', color: palette.orange, vertical: true, position: [-0.75, 1.2, -5.9], height: 0.55, broken: true },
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
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const own = useMemo(() => new THREE.Color(sign.color), [sign.color])
  const flicker = useRef({ off: 0, next: 2 + index })

  useFrame(({ clock }, delta) => {
    const m = material.current
    if (!m) return
    const t = clock.elapsedTime
    // Pulso al ritmo (§8.4): letreros alternos reaccionan con distinta fuerza
    const b = sampleBeat()
    let k = BASE + b.energy * b.pulse * (index % 2 ? 0.9 : 0.6)
    // El del color dominante del mood brilla más (§8.5)
    const dist = Math.abs(own.r - ambience.neon.r) + Math.abs(own.g - ambience.neon.g) + Math.abs(own.b - ambience.neon.b)
    k += Math.max(0, 0.6 - dist) * 1.2

    if (!reducedMotion) {
      // Zumbido muy leve
      k *= 0.96 + 0.04 * Math.sin(t * 50 + index * 7)
      // Roto: apagones irregulares de una fracción de segundo
      if (sign.broken) {
        const f = flicker.current
        f.next -= delta
        if (f.next <= 0) {
          f.off = 0.05 + Math.random() * 0.25
          f.next = 0.4 + Math.random() * (Math.random() < 0.3 ? 0.3 : 4)
        }
        if (f.off > 0) {
          f.off -= delta
          k *= Math.random() < 0.5 ? 0.15 : 0.5
        }
      }
    }
    m.color.setScalar(k)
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
