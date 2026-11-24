import { useMemo } from 'react'
import * as THREE from 'three'
import { palette } from '../data/palette'

/**
 * Torre de transmisión iluminada en el horizonte (diseño propio: mástil
 * de celosía simple, no la silueta de ninguna torre real).
 * Geometría mínima con material emisivo para que el bloom la haga brillar.
 */
export function Tower({ position = [-6.5, -1, -19] as [number, number, number] }) {
  const glow = useMemo(() => new THREE.Color('#ff9a55').multiplyScalar(1.6), [])
  const red = useMemo(() => new THREE.Color('#ff3030').multiplyScalar(3), [])
  const dark = palette.nightDeep

  return (
    <group position={position}>
      {/* Cuerpo: tronco de pirámide estrecho con aristas iluminadas */}
      <mesh position={[0, 3, 0]}>
        <cylinderGeometry args={[0.15, 0.9, 6, 4, 1, true]} />
        <meshBasicMaterial color={dark} fog={false} />
      </mesh>
      <lineSegments position={[0, 3, 0]}>
        <edgesGeometry args={[new THREE.CylinderGeometry(0.15, 0.9, 6, 4, 3)]} />
        <lineBasicMaterial color={glow} toneMapped={false} fog={false} />
      </lineSegments>
      {/* Plataformas */}
      {[2.2, 4.2].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[0.9 - y * 0.12, 0.12, 0.3]} />
          <meshBasicMaterial color={glow} toneMapped={false} fog={false} />
        </mesh>
      ))}
      {/* Antena y luz de aviso */}
      <mesh position={[0, 7, 0]}>
        <cylinderGeometry args={[0.02, 0.04, 2, 4]} />
        <meshBasicMaterial color={glow} toneMapped={false} fog={false} />
      </mesh>
      <mesh position={[0, 8.05, 0]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshBasicMaterial color={red} toneMapped={false} fog={false} />
      </mesh>
    </group>
  )
}
