import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { sampleBeat } from '../player/beat'
import { ambience } from '../scene/ambience'
import { DESK } from './dims'
import { dampMix, musicColor } from './musicLights'
import { useAppStore } from '../store/useAppStore'

const BASE = 2.5

/**
 * Tira LED detrás de la mesa. Pulsa al ritmo (§8.4) y su color sigue el
 * `mood` de la canción (§8.5). `color` es solo el valor inicial.
 */
export function LedStrip({ color = palette.neonCyan }: { color?: string }) {
  const base = useMemo(() => new THREE.Color(color), [color])
  const material = useRef<THREE.MeshBasicMaterial>(null)
  const light = useRef<THREE.PointLight>(null)
  const [cx, , cz] = DESK.center
  const reduced = useAppStore((s) => s.reducedMotion)
  const mix = useRef(0)
  const calm = useMemo(() => new THREE.Color(), [])

  useFrame(({ clock }, delta) => {
    const b = sampleBeat()
    calm.copy(ambience.led)
    mix.current = dampMix(mix.current, delta, reduced)
    // Mismo color que la tira del techo (fase desplazada para que no sean idénticas)
    const extra = musicColor(base, calm, mix.current, clock.elapsedTime + 4, b, reduced)
    const k = b.energy * b.pulse + extra * 1.5
    material.current?.color.copy(base).multiplyScalar(BASE + k * 2)
    if (light.current) {
      light.current.color.copy(base)
      light.current.intensity = 1.2 + k * 1.5
    }
  })

  return (
    <group position={[cx, DESK.topY - 0.03, cz - DESK.depth / 2 - 0.01]}>
      <mesh>
        <boxGeometry args={[DESK.width - 0.1, 0.012, 0.012]} />
        <meshBasicMaterial ref={material} color={base.clone().multiplyScalar(BASE)} toneMapped={false} />
      </mesh>
      {/* Luz que tiñe la pared de atrás */}
      {/* Por encima del tablero y con poco alcance: tiñe la pared de arriba, no la de debajo de la mesa */}
      <pointLight ref={light} color={color} intensity={1.2} distance={0.9} decay={2} position={[0, 0.3, -0.15]} />
    </group>
  )
}
