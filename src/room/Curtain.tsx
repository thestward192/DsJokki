import { palette } from '../data/palette'
import { ToonMaterial } from '../scene/ToonMaterial'
import { ROOM, WINDOW } from './dims'

const CLOTH = '#5a6cc0'
// Pliegues: [desplazamiento x, radio]
const FOLDS: [number, number][] = [
  [0, 0.07],
  [0.09, 0.06],
  [0.17, 0.065],
  [0.25, 0.05],
]

/** Barra y cortina recogida a la derecha del ventanal. */
export function Curtain() {
  const z = ROOM.backZ + 0.12
  const x0 = WINDOW.right + 0.02
  const top = WINDOW.top + 0.12
  const length = top - 0.35

  return (
    <group>
      {/* Barra */}
      <mesh position={[0, top + 0.03, z]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.015, 0.015, WINDOW.right - WINDOW.left + 0.9, 8]} />
        <ToonMaterial color={palette.silverDark} />
      </mesh>

      {/* Tela recogida: cilindros que se estrechan en la abrazadera */}
      {FOLDS.map(([dx, r], i) => (
        <mesh key={i} position={[x0 + dx - 0.12, top - length / 2, z - 0.02 * i]}>
          <cylinderGeometry args={[r, r * 0.8, length, 10]} />
          <ToonMaterial color={i % 2 ? CLOTH : '#4c5eb0'} />
        </mesh>
      ))}

      {/* Abrazadera */}
      <mesh position={[x0, 1.3, z - 0.03]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.16, 0.015, 6, 16]} />
        <ToonMaterial color={palette.orange} />
      </mesh>
    </group>
  )
}
