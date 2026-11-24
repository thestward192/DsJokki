import { useMemo } from 'react'
import * as THREE from 'three'
import { copy } from '../../data/copy'
import { palette } from '../../data/palette'
import { BlobShadow } from '../../scene/BlobShadow'
import { ToonMaterial } from '../../scene/ToonMaterial'
import { postItTexture } from './textures'

/*
 * Objetos de decoración de la mesa (DESIGN §5.1): sin interacción.
 * Cada uno es un componente para poder cambiarlo por su .glb.
 */

/** Cable genérico: tubo por una curva de puntos (coordenadas del padre). */
export function Cable({ points, color = '#1b1f30', radius = 0.0035 }: { points: [number, number, number][]; color?: string; radius?: number }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    return new THREE.TubeGeometry(curve, 48, radius, 6, false)
  }, [points, radius])
  return (
    <mesh geometry={geometry}>
      <ToonMaterial color={color} />
    </mesh>
  )
}

/** Auriculares tumbados sobre la mesa. El cable a la consola lo pone DeskItems. */
export function Headphones() {
  return (
    <group rotation-y={0.5}>
      <BlobShadow width={0.2} depth={0.14} opacity={0.4} />
      {/* Diadema: medio toro tumbado */}
      <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.075, 0.009, 8, 24, Math.PI]} />
        <ToonMaterial color={palette.orange} />
      </mesh>
      {/* Almohadillas */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.075, 0.02, -0.005]} rotation-z={Math.PI / 2}>
          <mesh>
            <cylinderGeometry args={[0.03, 0.03, 0.03, 20]} />
            <ToonMaterial color="#2b2f44" />
          </mesh>
          <mesh position={[0, s * -0.017, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.006, 20]} />
            <ToonMaterial color={palette.tokyoBlue} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Taza con lápices. */
export function PencilMug() {
  const pencils = [
    { x: -0.01, z: 0.008, tilt: 0.2, color: palette.lampWarm },
    { x: 0.012, z: -0.006, tilt: -0.15, color: palette.neonPink },
    { x: 0.0, z: -0.012, tilt: 0.05, color: palette.tokyoBlue },
  ]
  return (
    <group>
      <BlobShadow width={0.11} depth={0.11} opacity={0.45} />
      <mesh position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.035, 0.032, 0.09, 24]} />
        <ToonMaterial color={palette.white} />
      </mesh>
      {/* Asa */}
      <mesh position={[0.04, 0.048, 0]}>
        <torusGeometry args={[0.018, 0.005, 6, 14]} />
        <ToonMaterial color={palette.white} />
      </mesh>
      {/* Gatito dibujado: una mancha naranja */}
      <mesh position={[0, 0.05, 0.0352]}>
        <circleGeometry args={[0.014, 16]} />
        <meshBasicMaterial color={palette.orange} />
      </mesh>
      {pencils.map((p, i) => (
        <group key={i} position={[p.x, 0.1, p.z]} rotation-z={p.tilt}>
          <mesh>
            <cylinderGeometry args={[0.0045, 0.0045, 0.11, 6]} />
            <ToonMaterial color={p.color} />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <coneGeometry args={[0.0045, 0.012, 6]} />
            <ToonMaterial color="#e9c99a" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Post-its con frases de las canciones (frases PENDIENTE). */
export function PostIts() {
  const notes = useMemo(
    () =>
      copy.desk.postIts.map((text, i) => ({
        texture: postItTexture(text, [palette.lampWarm, '#ffb3d1', '#b8f0c8', '#a9d4ff'][i % 4]),
        x: i * 0.075,
        z: (i % 2) * 0.02,
        r: (i % 2 ? -1 : 1) * (0.12 + i * 0.05),
      })),
    [],
  )
  return (
    <group>
      {notes.map((n, i) => (
        <mesh key={i} position={[n.x, 0.0012 + i * 0.0003, n.z]} rotation={[-Math.PI / 2, 0, n.r]}>
          <planeGeometry args={[0.07, 0.07]} />
          <meshStandardMaterial map={n.texture} roughness={0.9} />
        </mesh>
      ))}
    </group>
  )
}

/** Cargador (el cable lo pone DeskItems). */
export function Charger() {
  return (
    <group>
      <mesh position={[0, 0.012, 0]}>
        <boxGeometry args={[0.04, 0.024, 0.04]} />
        <ToonMaterial color={palette.white} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.008, 0.012, -0.026]}>
          <boxGeometry args={[0.003, 0.012, 0.014]} />
          <meshStandardMaterial color={palette.silverLight} metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}
