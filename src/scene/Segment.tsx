import { useMemo } from 'react'
import * as THREE from 'three'
import { ToonMaterial } from './ToonMaterial'

type V3 = [number, number, number]

/** Cilindro entre dos puntos (brazos de lámpara, cables rectos, barras). */
export function Segment({ from, to, radius = 0.012, color }: { from: V3; to: V3; radius?: number; color: string }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
      length: dir.length(),
    }
  }, [from, to])

  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[radius, radius, length, 8]} />
      <ToonMaterial color={color} />
    </mesh>
  )
}
