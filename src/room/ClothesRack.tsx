import { palette } from '../data/palette'
import { Outlined } from '../scene/Outlined'
import { ToonMaterial } from '../scene/ToonMaterial'

/**
 * Perchero con merch (sudadera y camiseta). En la fase 7 será enlace a la tienda.
 */
export function ClothesRack({ position = [2.6, 0, -0.75] as [number, number, number] }) {
  return (
    <group position={position} rotation-y={-1.2}>
      {/* Estructura */}
      {[-0.4, 0.4].map((x) => (
        <mesh key={x} position={[x, 0.75, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 1.5, 8]} />
          <ToonMaterial color={palette.silverDark} />
        </mesh>
      ))}
      <mesh position={[0, 1.5, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.015, 0.015, 0.84, 8]} />
        <ToonMaterial color={palette.silverDark} />
      </mesh>

      {/* Sudadera */}
      <Garment x={-0.15} color={palette.orange} long />
      {/* Camiseta */}
      <Garment x={0.17} color={palette.white} />
    </group>
  )
}

function Garment({ x, color, long = false }: { x: number; color: string; long?: boolean }) {
  const h = long ? 0.62 : 0.5
  return (
    <group position={[x, 1.47, 0]}>
      {/* Percha */}
      <mesh position={[0, -0.03, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.006, 0.006, 0.3, 6]} />
        <ToonMaterial color={palette.nightDeep} />
      </mesh>
      {/* Cuerpo */}
      <mesh position={[0, -0.05 - h / 2, 0]}>
        <boxGeometry args={[0.3, h, 0.06]} />
        <ToonMaterial color={color} />
        <Outlined thickness={0.008} />
      </mesh>
      {/* Mangas */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.19, -0.05 - (long ? 0.25 : 0.1), 0]} rotation-z={s * (long ? 0.12 : 0.6)}>
          <boxGeometry args={[0.08, long ? 0.5 : 0.18, 0.05]} />
          <ToonMaterial color={color} />
        </mesh>
      ))}
    </group>
  )
}
