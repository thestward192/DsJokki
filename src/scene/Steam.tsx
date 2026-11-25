import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useAppStore, useQualityPreset } from '../store/useAppStore'
import { makeCanvasTexture } from './canvasTexture'

let puffTexture: THREE.CanvasTexture | null = null
function getPuff() {
  if (!puffTexture) {
    puffTexture = makeCanvasTexture(64, 64, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
      g.addColorStop(0, 'rgba(255,255,255,0.9)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    })
  }
  return puffTexture
}

/**
 * Vapor que sube (DESIGN §5.1/§5.4): sprites que suben, se ensanchan y se
 * desvanecen en bucle. Pensado para el ramen (fase 7) y la taza.
 * `boost` > 1 lo agita (al hacer clic en el ramen).
 */
export function Steam({ count = 10, height = 0.25, spread = 0.03, boost = 1 }: { count?: number; height?: number; spread?: number; boost?: number }) {
  const { particles } = useQualityPreset()
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const n = Math.max(3, Math.round(count * Math.max(particles, 0.4)))
  const sprites = useRef<THREE.Sprite[]>([])
  sprites.current.length = n
  const seeds = useMemo(() => Array.from({ length: n }, (_, i) => ({ offset: i / n, x: Math.random() - 0.5, z: Math.random() - 0.5 })), [n])
  const materials = useMemo(
    () => Array.from({ length: n }, () => new THREE.SpriteMaterial({ map: getPuff(), transparent: true, depthWrite: false, opacity: 0, color: '#dfe8ff' })),
    [n],
  )

  useFrame(({ clock }) => {
    const t = reducedMotion ? 0.5 : clock.elapsedTime * 0.25 * boost
    // Recorre las semillas actuales (si la calidad baja, hay menos sprites que antes)
    seeds.forEach((seed, i) => {
      const s = sprites.current[i]
      if (!s) return
      const life = (t + seed.offset) % 1
      s.position.set(seed.x * spread + Math.sin(life * 6 + i) * 0.01 * boost, life * height, seed.z * spread)
      const size = 0.03 + life * 0.07
      s.scale.set(size, size, 1)
      s.material.opacity = Math.sin(life * Math.PI) * 0.22
    })
  })

  return (
    <group>
      {seeds.map((_, i) => (
        <sprite key={i} ref={(s) => { if (s) sprites.current[i] = s }} material={materials[i]} />
      ))}
    </group>
  )
}
