import { palette } from '../data/palette'
import { Outlined } from '../scene/Outlined'
import { ToonMaterial } from '../scene/ToonMaterial'

const FABRIC = '#2c3b85'

/** Sofá cama contra la pared derecha, con un cojín del gato. */
export function Sofa({ position = [2.5, 0, 0.45] as [number, number, number] }) {
  return (
    <group position={position} rotation-y={-Math.PI / 2}>
      {/* Base */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[1.8, 0.4, 0.85]} />
        <ToonMaterial color={FABRIC} />
        <Outlined />
      </mesh>
      {/* Respaldo (contra la pared) */}
      <mesh position={[0, 0.55, 0.36]}>
        <boxGeometry args={[1.8, 0.5, 0.16]} />
        <ToonMaterial color={FABRIC} />
        <Outlined />
      </mesh>
      {/* Colchoneta */}
      <mesh position={[0, 0.44, -0.05]}>
        <boxGeometry args={[1.7, 0.09, 0.72]} />
        <ToonMaterial color="#3b4ea3" />
      </mesh>
      {/* Cojín del gato: cuerpo + orejas */}
      <group position={[-0.5, 0.6, 0.12]} rotation-x={-0.3}>
        <mesh scale={[1, 0.85, 0.45]}>
          <sphereGeometry args={[0.17, 16, 12]} />
          <ToonMaterial color={palette.white} />
          <Outlined thickness={0.008} />
        </mesh>
        {[-0.09, 0.09].map((x) => (
          <mesh key={x} position={[x, 0.15, 0]} rotation-z={x > 0 ? -0.3 : 0.3}>
            <coneGeometry args={[0.05, 0.08, 4]} />
            <ToonMaterial color={palette.white} />
          </mesh>
        ))}
      </group>
      {/* Manta naranja */}
      <mesh position={[0.45, 0.5, -0.05]} rotation-y={0.1}>
        <boxGeometry args={[0.6, 0.04, 0.74]} />
        <ToonMaterial color={palette.orange} />
      </mesh>
    </group>
  )
}
