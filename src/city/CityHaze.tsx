import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ambience } from '../scene/ambience'
import { makeCanvasTexture } from '../scene/canvasTexture'

/**
 * Niebla de la ciudad (DESIGN §8.5): planos con degradado vertical entre
 * capas. Su color y densidad siguen el `mood` de la canción.
 */
function HazePlane({ z, bottom, height, strength }: { z: number; bottom: number; height: number; strength: number }) {
  const material = useRef<THREE.MeshBasicMaterial>(null)
  const alphaMap = useMemo(
    () =>
      makeCanvasTexture(4, 128, (c, w, h) => {
        // En alphaMap cuenta el canal verde: blanco abajo (denso) → negro arriba
        const g = c.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, '#000')
        g.addColorStop(0.55, '#333')
        g.addColorStop(1, '#fff')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
      }),
    [],
  )

  useFrame(() => {
    const m = material.current
    if (!m) return
    m.color.copy(ambience.hazeColor)
    m.opacity = Math.min(1, ambience.haze * strength)
  })

  return (
    <mesh position={[0, bottom + height / 2, z]} renderOrder={2}>
      <planeGeometry args={[40, height]} />
      <meshBasicMaterial ref={material} alphaMap={alphaMap} transparent depthWrite={false} fog={false} toneMapped={false} />
    </mesh>
  )
}

export function CityHaze() {
  return (
    <group>
      <HazePlane z={-12.5} bottom={-2} height={7} strength={1} />
      <HazePlane z={-7.8} bottom={-3} height={5} strength={0.7} />
    </group>
  )
}
