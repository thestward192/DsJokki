import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { sampleBeat } from '../player/beat'
import { DESK } from './dims'

const BASE = 2.5

/**
 * Tira LED detrás de la mesa. Pulsa al ritmo de la canción (§8.4).
 * En la fase 6 su color seguirá el `mood` de cada canción.
 */
export function LedStrip({ color = palette.neonCyan }: { color?: string }) {
  const base = useMemo(() => new THREE.Color(color), [color])
  const material = useRef<THREE.MeshBasicMaterial>(null)
  const light = useRef<THREE.PointLight>(null)
  const [cx, , cz] = DESK.center

  useFrame(() => {
    const b = sampleBeat()
    const k = b.energy * b.pulse
    material.current?.color.copy(base).multiplyScalar(BASE + k * 2)
    if (light.current) light.current.intensity = 1.2 + k * 1.5
  })

  return (
    <group position={[cx, DESK.topY - 0.03, cz - DESK.depth / 2 - 0.01]}>
      <mesh>
        <boxGeometry args={[DESK.width - 0.1, 0.012, 0.012]} />
        <meshBasicMaterial ref={material} color={base.clone().multiplyScalar(BASE)} toneMapped={false} />
      </mesh>
      {/* Luz que tiñe la pared de atrás */}
      <pointLight ref={light} color={color} intensity={1.2} distance={1.6} decay={2} position={[0, 0.05, -0.2]} />
    </group>
  )
}
