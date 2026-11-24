import { MeshReflectorMaterial } from '@react-three/drei'
import { Outlined } from '../scene/Outlined'
import { ToonMaterial } from '../scene/ToonMaterial'
import { useQualityPreset } from '../store/useAppStore'
import { DESK } from './dims'

const WOOD = '#4b3f78' // madera oscura teñida de azul por la noche
const LEG = '#232b5e'

/**
 * Mesa principal. En calidad alta la superficie refleja muy suave el neón
 * (MeshReflectorMaterial); en media/baja es toon plano.
 */
export function Desk() {
  const { reflector, shadows } = useQualityPreset()
  const [cx, , cz] = DESK.center
  const topCenterY = DESK.topY - DESK.thickness / 2
  const legH = DESK.topY - DESK.thickness
  const lx = DESK.width / 2 - 0.08
  const lz = DESK.depth / 2 - 0.08

  return (
    <group position={[cx, 0, cz]}>
      <mesh position={[0, topCenterY, 0]} castShadow={shadows} receiveShadow={shadows}>
        <boxGeometry args={[DESK.width, DESK.thickness, DESK.depth]} />
        <ToonMaterial color={WOOD} />
        <Outlined thickness={0.01} />
      </mesh>

      {reflector && (
        <mesh rotation-x={-Math.PI / 2} position={[0, DESK.topY + 0.001, 0]}>
          <planeGeometry args={[DESK.width, DESK.depth]} />
          <MeshReflectorMaterial
            resolution={512}
            blur={[300, 80]}
            mixBlur={1}
            mixStrength={0.6}
            mirror={0}
            roughness={0.9}
            depthScale={0}
            color={WOOD}
            metalness={0}
            transparent
            opacity={0.55}
          />
        </mesh>
      )}

      {/* Patas */}
      {[
        [-lx, -lz],
        [lx, -lz],
        [-lx, lz],
        [lx, lz],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, legH / 2, z]} castShadow={shadows}>
          <boxGeometry args={[0.06, legH, 0.06]} />
          <ToonMaterial color={LEG} />
        </mesh>
      ))}

      {/* Faldón trasero */}
      <mesh position={[0, DESK.topY - 0.12, -DESK.depth / 2 + 0.05]}>
        <boxGeometry args={[DESK.width - 0.2, 0.14, 0.02]} />
        <ToonMaterial color={LEG} />
      </mesh>
    </group>
  )
}
