import { palette } from '../data/palette'
import { ToonMaterial } from '../scene/ToonMaterial'
import { useQualityPreset } from '../store/useAppStore'
import { ROOM, WINDOW } from './dims'

const WALL = '#1d2a5c' // azul medianoche un punto más claro, para que la luz cálida se note
const FLOOR = '#141a3d'

/** Suelo, techo y paredes. La pared del fondo deja el hueco del ventanal. */
export function Walls() {
  const { shadows } = useQualityPreset()
  const { width, height, backZ, frontZ, wallThickness: t } = ROOM
  const half = width / 2
  const depth = frontZ - backZ
  const midZ = (frontZ + backZ) / 2
  const bz = backZ - t / 2

  // Piezas de la pared del fondo alrededor del hueco del ventanal
  const leftW = WINDOW.left + half
  const rightW = half - WINDOW.right
  const winW = WINDOW.right - WINDOW.left

  return (
    <group>
      {/* Suelo */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, midZ]} receiveShadow={shadows}>
        <planeGeometry args={[width, depth]} />
        <ToonMaterial color={FLOOR} />
      </mesh>
      {/* Techo */}
      <mesh rotation-x={Math.PI / 2} position={[0, height, midZ]}>
        <planeGeometry args={[width, depth]} />
        <ToonMaterial color={palette.nightDeep} />
      </mesh>

      {/* Pared del fondo: izquierda, derecha, bajo y sobre el ventanal */}
      <mesh position={[-half + leftW / 2, height / 2, bz]} receiveShadow={shadows}>
        <boxGeometry args={[leftW, height, t]} />
        <ToonMaterial color={WALL} />
      </mesh>
      <mesh position={[half - rightW / 2, height / 2, bz]} receiveShadow={shadows}>
        <boxGeometry args={[rightW, height, t]} />
        <ToonMaterial color={WALL} />
      </mesh>
      <mesh position={[0, WINDOW.bottom / 2, bz]} receiveShadow={shadows}>
        <boxGeometry args={[winW, WINDOW.bottom, t]} />
        <ToonMaterial color={WALL} />
      </mesh>
      <mesh position={[0, (height + WINDOW.top) / 2, bz]}>
        <boxGeometry args={[winW, height - WINDOW.top, t]} />
        <ToonMaterial color={WALL} />
      </mesh>

      {/* Paredes laterales */}
      <mesh position={[-half, height / 2, midZ]} rotation-y={Math.PI / 2} receiveShadow={shadows}>
        <planeGeometry args={[depth, height]} />
        <ToonMaterial color={WALL} />
      </mesh>
      <mesh position={[half, height / 2, midZ]} rotation-y={-Math.PI / 2} receiveShadow={shadows}>
        <planeGeometry args={[depth, height]} />
        <ToonMaterial color={WALL} />
      </mesh>

      {/* Zócalo */}
      <mesh position={[0, 0.04, backZ + 0.01]}>
        <boxGeometry args={[width, 0.08, 0.02]} />
        <ToonMaterial color={palette.nightDeep} />
      </mesh>
    </group>
  )
}
