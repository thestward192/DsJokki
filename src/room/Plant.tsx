import { palette } from '../data/palette'
import { Outlined } from '../scene/Outlined'
import { ToonMaterial } from '../scene/ToonMaterial'

const LEAVES: [number, number, number, number][] = [
  // x, y, z, escala
  [0, 0.75, 0, 1],
  [0.12, 0.62, 0.05, 0.8],
  [-0.12, 0.65, -0.03, 0.85],
  [0.03, 0.92, -0.04, 0.7],
]

/** Planta grande de suelo, en la esquina derecha bajo el póster. */
export function Plant({ position = [1.75, 0, -1.45] as [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.16, 0.12, 0.34, 16]} />
        <ToonMaterial color={palette.white} />
        <Outlined />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.012, 0.015, 0.5, 6]} />
        <ToonMaterial color="#5a4630" />
      </mesh>
      {LEAVES.map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} scale={s}>
          <icosahedronGeometry args={[0.17, 0]} />
          <ToonMaterial color={i % 2 ? '#2f8f6d' : '#3fae84'} />
        </mesh>
      ))}
    </group>
  )
}
