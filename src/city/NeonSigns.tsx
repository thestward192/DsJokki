import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sampleBeat } from '../player/beat'
import { ambience } from '../scene/ambience'
import { useAppStore } from '../store/useAppStore'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { JP_FONT, makeCanvasTexture } from '../scene/canvasTexture'
import { pick, range, seededRandom } from '../scene/random'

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

const FRAME = '#070a1c'
const FACADES = ['#141c4c', '#18215a', '#111843']
const SIDE = '#0b1132'
const LIT = [palette.lampWarm, palette.lampWarm, '#ffe2a8', palette.skyLight]
const BUILDING_BOTTOM = -2.6
const PX_PER_M = 80

/** Fachada con ventanas (canvas pequeño, una por edificio). */
function makeFacade(seed: number, w: number, h: number) {
  return makeCanvasTexture(Math.round(w * PX_PER_M), Math.round(h * PX_PER_M), (c, cw, ch) => {
    const rng = seededRandom(seed)
    c.fillStyle = pick(rng, FACADES)
    c.fillRect(0, 0, cw, ch)
    const ww = 5
    const wh = 6
    const gx = 10
    const gy = 13
    const cols = Math.max(1, Math.floor((cw - 6) / gx))
    const off = (cw - cols * gx) / 2 + (gx - ww) / 2
    const tint = pick(rng, LIT)
    for (let y = 10; y < ch - 4; y += gy) {
      for (let i = 0; i < cols; i++) {
        const r = rng()
        if (r < 0.32) {
          c.fillStyle = rng() < 0.8 ? tint : pick(rng, LIT)
          c.globalAlpha = range(rng, 0.55, 1)
        } else {
          c.fillStyle = '#0a0f2e'
          c.globalAlpha = 0.9
        }
        c.fillRect(off + i * gx, y, ww, wh)
      }
    }
    c.globalAlpha = 1
    // Cornisa oscura arriba
    c.fillStyle = SIDE
    c.fillRect(0, 0, cw, 4)
  })
}

/**
 * Edificio cercano que sostiene un letrero: caja con fachada de ventanas
 * (se ve el lateral con el parallax, así que tiene volumen) y su azotea.
 */
function SignBuilding({ x, z, w, roof, seed }: { x: number; z: number; w: number; roof: number; seed: number }) {
  const h = roof - BUILDING_BOTTOM
  const D = 0.5
  const facade = useMemo(() => makeFacade(seed, w, h), [seed, w, h])
  useEffect(() => () => facade.dispose(), [facade])
  const side = useMemo(() => new THREE.MeshBasicMaterial({ color: SIDE, fog: false }), [])
  const front = useMemo(() => new THREE.MeshBasicMaterial({ map: facade, fog: false, toneMapped: false }), [facade])
  // Orden de caras de BoxGeometry: +x, -x, +y, -y, +z, -z
  const mats = useMemo(() => [side, side, side, side, front, side], [side, front])
  const tank = seed % 3 !== 0
  return (
    <group position={[x, 0, z - D / 2]}>
      <mesh position={[0, BUILDING_BOTTOM + h / 2, 0]} material={mats}>
        <boxGeometry args={[w, h, D]} />
      </mesh>
      {/* Remate de azotea: depósito de agua o cuarto de máquinas */}
      {tank ? (
        <mesh position={[w * (seed % 2 ? 0.25 : -0.25), roof + 0.06, -0.1]} material={side}>
          <cylinderGeometry args={[0.06, 0.06, 0.12, 10]} />
        </mesh>
      ) : (
        <mesh position={[w * 0.2, roof + 0.05, -0.1]} material={side}>
          <boxGeometry args={[w * 0.3, 0.1, 0.2]} />
        </mesh>
      )}
    </group>
  )
}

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

  // Edificio propio para cada letrero: los de la capa cercana quedan por
  // debajo del alféizar y los letreros flotaban delante de la capa media.
  const [x, y, z] = sign.position
  const w = sign.height * aspect
  const h = sign.height
  const vertical = sign.vertical
  const lift = [0.18, 0.32, 0.1, 0.25, 0.14, 0.22][index % 6]
  const roof = vertical ? y + h / 2 + lift : y - h / 2 - 0.09
  const bw = vertical ? w + 0.42 : Math.max(w * 1.12, 0.5)
  // Los verticales van cerca de un borde de la fachada, como en las calles de Tokio
  const bx = vertical ? x + (index % 2 ? 0.13 : -0.13) : x
  const face = z - 0.12 - (index % 3) * 0.08
  return (
    <group>
      <SignBuilding x={bx} z={face} w={bw} roof={roof} seed={31 + index * 7} />
      <group position={[x, y, face + 0.07]}>
        {/* Caja del letrero (da grosor) */}
        <mesh position={[0, 0, -0.03]}>
          <boxGeometry args={[w + 0.03, h + 0.03, 0.05]} />
          <meshBasicMaterial color={FRAME} fog={false} />
        </mesh>
        <mesh>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial ref={material} map={texture} color={[BASE, BASE, BASE]} transparent depthWrite={false} toneMapped={false} fog={false} />
        </mesh>
        {vertical ? (
          // Escuadras que lo sujetan a la fachada
          [h / 2 - 0.05, -h / 2 + 0.05].map((dy) => (
            <mesh key={dy} position={[0, dy, -0.05]}>
              <boxGeometry args={[w + 0.06, 0.016, 0.1]} />
              <meshBasicMaterial color={FRAME} fog={false} />
            </mesh>
          ))
        ) : (
          // Cartel de azotea: patas hasta el tejado y una pasarela
          <>
            {[-w * 0.35, w * 0.35].map((dx) => (
              <mesh key={dx} position={[dx, -h / 2 - 0.045, -0.04]}>
                <boxGeometry args={[0.018, 0.1, 0.018]} />
                <meshBasicMaterial color={FRAME} fog={false} />
              </mesh>
            ))}
            <mesh position={[0, -h / 2 - 0.02, -0.02]}>
              <boxGeometry args={[w * 0.92, 0.01, 0.06]} />
              <meshBasicMaterial color={FRAME} fog={false} />
            </mesh>
          </>
        )}
      </group>
    </group>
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
