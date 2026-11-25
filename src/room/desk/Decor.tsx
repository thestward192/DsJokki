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

/**
 * Cable: tubo suave por una curva de puntos (coordenadas del padre).
 * Curva centrípeta (sin bucles raros) y extremos cerrados con una esfera,
 * para que no se vea el tubo hueco cortado.
 */
export function Cable({ points, color = '#1b1f30', radius = 0.0035 }: { points: [number, number, number][]; color?: string; radius?: number }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(...p)),
      false,
      'centripetal',
    )
    return new THREE.TubeGeometry(curve, Math.max(48, points.length * 24), radius, 8, false)
  }, [points, radius])
  const first = points[0]
  const last = points[points.length - 1]
  return (
    <group>
      <mesh geometry={geometry}>
        <ToonMaterial color={color} />
      </mesh>
      {[first, last].map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[radius, 8, 6]} />
          <ToonMaterial color={color} />
        </mesh>
      ))}
    </group>
  )
}

/** Giro de los auriculares sobre la mesa y punto de salida del cable (local). */
export const HEADPHONES_ROT = 0.5
export const HEADPHONES_JACK: [number, number, number] = [-0.098, 0.012, 0.012]

/**
 * Auriculares apoyados sobre la mesa: las dos copas de lado sobre la madera
 * y la diadema en arco por encima, con almohadilla. El cable sale de la base
 * de la copa izquierda (HEADPHONES_JACK); el resto lo pone DeskItems.
 */
export function Headphones() {
  const R = 0.075 // media anchura de la diadema
  const CUP_R = 0.036
  const cupY = CUP_R
  const bandY = cupY + 0.03
  const padArc = 1.3
  return (
    <group rotation-y={HEADPHONES_ROT}>
      <BlobShadow width={0.24} depth={0.1} opacity={0.4} />
      {/* Diadema: arco vertical entre las dos copas */}
      <mesh position={[0, bandY, 0]}>
        <torusGeometry args={[R, 0.006, 8, 32, Math.PI]} />
        <ToonMaterial color={palette.orange} />
      </mesh>
      {/* Almohadilla de la diadema (arriba) */}
      <mesh position={[0, bandY, 0]} rotation-z={Math.PI / 2 - padArc / 2}>
        <torusGeometry args={[R - 0.004, 0.011, 8, 20, padArc]} />
        <ToonMaterial color="#2b2f44" />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * R, 0, 0]}>
          {/* Horquilla que baja de la diadema a la copa */}
          <mesh position={[0, (cupY + bandY) / 2 + 0.006, 0]}>
            <boxGeometry args={[0.008, bandY - cupY + 0.012, 0.012]} />
            <ToonMaterial color={palette.silverDark} />
          </mesh>
          {/* Copa (eje en x, apoyada sobre su canto). Tras girar π/2 en z, +y local apunta a -x */}
          <group position={[s * 0.006, cupY, 0]} rotation-z={Math.PI / 2}>
            <mesh>
              <cylinderGeometry args={[CUP_R, CUP_R * 0.92, 0.03, 24]} />
              <ToonMaterial color="#2b2f44" />
            </mesh>
            {/* Tapa exterior naranja con un punto azul */}
            <mesh position={[0, -s * 0.0155, 0]}>
              <cylinderGeometry args={[CUP_R * 0.75, CUP_R * 0.75, 0.002, 24]} />
              <ToonMaterial color={palette.orange} />
            </mesh>
            <mesh position={[0, -s * 0.0168, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.001, 12]} />
              <ToonMaterial color={palette.tokyoBlue} />
            </mesh>
            {/* Almohadilla interior (hacia la otra copa) */}
            <mesh position={[0, s * 0.017, 0]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[CUP_R * 0.7, 0.007, 8, 24]} />
              <ToonMaterial color="#1b1f30" />
            </mesh>
          </group>
        </group>
      ))}
      {/* Funda del cable a la salida de la copa izquierda */}
      <mesh position={[-R - 0.016, 0.014, 0.008]} rotation-z={0.9} rotation-y={-0.4}>
        <cylinderGeometry args={[0.0055, 0.0045, 0.02, 8]} />
        <ToonMaterial color="#1b1f30" />
      </mesh>
    </group>
  )
}

/** Clavija del cable (jack) metida en un lateral: eje en x, entra hacia -x. */
export function JackPlug({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation-z={Math.PI / 2}>
      <mesh position={[0, -0.012, 0]}>
        <cylinderGeometry args={[0.0055, 0.0055, 0.022, 10]} />
        <ToonMaterial color={palette.orange} />
      </mesh>
      <mesh position={[0, -0.026, 0]}>
        <cylinderGeometry args={[0.0042, 0.0055, 0.008, 10]} />
        <ToonMaterial color="#1b1f30" />
      </mesh>
      <mesh position={[0, 0.002, 0]}>
        <cylinderGeometry args={[0.0028, 0.0028, 0.006, 8]} />
        <ToonMaterial color={palette.silverDark} />
      </mesh>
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
