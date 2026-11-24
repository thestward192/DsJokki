import { palette } from '../data/palette'
import { seededRandom, pick, range } from '../scene/random'
import { Outlined } from '../scene/Outlined'
import { ToonMaterial } from '../scene/ToonMaterial'
import { ROOM } from './dims'

const BOARD = '#3a3170'
const SPINES = [palette.orange, palette.tokyoBlue, palette.neonPink, '#6bd0a8', palette.lampWarm, '#8b7bd8', palette.skyLight]

/**
 * Estante de pared a la izquierda del ventanal: mangas (lomos de colores sin
 * títulos), figuras, una planta pequeña y una cámara de fotos vieja.
 */
export function Shelf({ position = [-2.25, 1.35, ROOM.backZ + 0.14] as [number, number, number] }) {
  const rng = seededRandom(7)

  // Mangas: fila de lomos en la balda inferior
  const books: { x: number; h: number; w: number; color: string }[] = []
  let x = -0.42
  while (x < 0.05) {
    const w = range(rng, 0.035, 0.05)
    books.push({ x: x + w / 2, h: range(rng, 0.17, 0.22), w, color: pick(rng, SPINES) })
    x += w + 0.004
  }

  return (
    <group position={position}>
      {/* Baldas */}
      {[0, 0.42, 0.84].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[1.0, 0.035, 0.26]} />
          <ToonMaterial color={BOARD} />
          <Outlined thickness={0.008} />
        </mesh>
      ))}

      {/* Balda 1: mangas */}
      {books.map((b, i) => (
        <mesh key={i} position={[b.x, 0.02 + b.h / 2, 0]}>
          <boxGeometry args={[b.w, b.h, 0.15]} />
          <ToonMaterial color={b.color} />
        </mesh>
      ))}
      {/* Manga tumbado */}
      <mesh position={[0.25, 0.04, 0]} rotation-y={0.2}>
        <boxGeometry args={[0.14, 0.04, 0.2]} />
        <ToonMaterial color={palette.neonPink} />
      </mesh>

      {/* Balda 2: figuras (cápsulas y conos, personajes originales sin rasgos) */}
      <Figure x={-0.3} y={0.44} color={palette.orange} />
      <Figure x={-0.12} y={0.44} color={palette.skyLight} scale={0.8} />
      <Figure x={0.05} y={0.44} color={palette.neonPink} scale={1.1} />
      <OldCamera x={0.3} y={0.44} />

      {/* Balda 3: planta pequeña */}
      <group position={[-0.25, 0.86, 0]}>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.05, 0.04, 0.1, 12]} />
          <ToonMaterial color={palette.orange} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <icosahedronGeometry args={[0.08, 0]} />
          <ToonMaterial color="#3f9b78" />
        </mesh>
      </group>
      {/* Balda 3: caja con kanji (decoración) */}
      <mesh position={[0.15, 0.94, 0]}>
        <boxGeometry args={[0.22, 0.15, 0.15]} />
        <ToonMaterial color={palette.tokyoBlue} />
      </mesh>
    </group>
  )
}

function Figure({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
  return (
    <group position={[x, y, 0]} scale={scale}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.04, 0.045, 0.02, 12]} />
        <ToonMaterial color={palette.nightDeep} />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <capsuleGeometry args={[0.03, 0.06, 4, 10]} />
        <ToonMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <ToonMaterial color={palette.white} />
      </mesh>
    </group>
  )
}

function OldCamera({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y + 0.06, 0.02]} rotation-y={-0.3}>
      <mesh>
        <boxGeometry args={[0.16, 0.09, 0.06]} />
        <ToonMaterial color="#2b2b3d" />
      </mesh>
      <mesh position={[0, 0, 0.045]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.03, 0.03, 0.04, 16]} />
        <ToonMaterial color={palette.silverLight} />
      </mesh>
      <mesh position={[-0.05, 0.055, 0]}>
        <boxGeometry args={[0.04, 0.02, 0.04]} />
        <ToonMaterial color={palette.silverDark} />
      </mesh>
    </group>
  )
}
