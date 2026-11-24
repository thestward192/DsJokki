import { palette } from '../data/palette'
import { Outlined } from '../scene/Outlined'
import { ToonMaterial } from '../scene/ToonMaterial'
import { ROOM, WINDOW } from './dims'

const FRAME = '#2a356e'
const FRAME_T = 0.06

/**
 * Ventanal: marco, dos montantes, vidrio con un leve tinte y el alféizar
 * (donde dormirá el gato en la fase 6). La lluvia del vidrio llega en la fase 6.
 */
export function Window() {
  const z = ROOM.backZ
  const w = WINDOW.right - WINDOW.left
  const h = WINDOW.top - WINDOW.bottom
  const cy = (WINDOW.top + WINDOW.bottom) / 2

  return (
    <group>
      {/* Marco exterior */}
      <mesh position={[0, WINDOW.top - FRAME_T / 2, z]}>
        <boxGeometry args={[w, FRAME_T, 0.12]} />
        <ToonMaterial color={FRAME} />
      </mesh>
      <mesh position={[0, WINDOW.bottom + FRAME_T / 2, z]}>
        <boxGeometry args={[w, FRAME_T, 0.12]} />
        <ToonMaterial color={FRAME} />
      </mesh>
      <mesh position={[WINDOW.left + FRAME_T / 2, cy, z]}>
        <boxGeometry args={[FRAME_T, h, 0.12]} />
        <ToonMaterial color={FRAME} />
      </mesh>
      <mesh position={[WINDOW.right - FRAME_T / 2, cy, z]}>
        <boxGeometry args={[FRAME_T, h, 0.12]} />
        <ToonMaterial color={FRAME} />
      </mesh>

      {/* Montantes: tres paños */}
      {[-w / 6, w / 6].map((x) => (
        <mesh key={x} position={[x, cy, z]}>
          <boxGeometry args={[0.035, h, 0.08]} />
          <ToonMaterial color={FRAME} />
        </mesh>
      ))}

      {/* Vidrio: tinte celeste casi invisible, sin escribir profundidad */}
      <mesh position={[0, cy, z - 0.02]} renderOrder={1}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color={palette.skyLight} transparent opacity={0.05} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Alféizar interior */}
      <mesh position={[0, WINDOW.bottom - 0.02, z + 0.12]}>
        <boxGeometry args={[w + 0.2, 0.05, 0.28]} />
        <ToonMaterial color="#323f7f" />
        <Outlined />
      </mesh>
    </group>
  )
}
