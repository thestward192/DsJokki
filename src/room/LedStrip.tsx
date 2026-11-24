import { useMemo } from 'react'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { DESK } from './dims'

/**
 * Tira LED detrás de la mesa. En la fase 5/6 su color seguirá el `mood`
 * de la canción y pulsará al ritmo; por ahora es cian fijo.
 */
export function LedStrip({ color = palette.neonCyan }: { color?: string }) {
  const c = useMemo(() => new THREE.Color(color).multiplyScalar(2.5), [color])
  const [cx, , cz] = DESK.center
  return (
    <group position={[cx, DESK.topY - 0.03, cz - DESK.depth / 2 - 0.01]}>
      <mesh>
        <boxGeometry args={[DESK.width - 0.1, 0.012, 0.012]} />
        <meshBasicMaterial color={c} toneMapped={false} />
      </mesh>
      {/* Luz que tiñe la pared de atrás */}
      <pointLight color={color} intensity={1.2} distance={1.6} decay={2} position={[0, 0.05, -0.2]} />
    </group>
  )
}
