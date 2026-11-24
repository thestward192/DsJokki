import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

const PER_STRING = 12

/**
 * Faroles rojos colgados sobre una calle, abajo en la capa cercana.
 * Dos hileras instanciadas (1 draw call en total para los faroles).
 */
export function Lanterns({ z = -5.4 }: { z?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const strings = useMemo(
    () => [
      { from: new THREE.Vector3(-3.5, 0.15, z), to: new THREE.Vector3(3.5, 0.15, z), sag: 0.25 },
      { from: new THREE.Vector3(-3.2, -0.35, z + 0.3), to: new THREE.Vector3(3.2, -0.35, z + 0.3), sag: 0.2 },
    ],
    [z],
  )

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const p = new THREE.Vector3()
    let i = 0
    for (const s of strings) {
      for (let k = 0; k < PER_STRING; k++) {
        const t = (k + 0.5) / PER_STRING
        p.lerpVectors(s.from, s.to, t)
        p.y -= Math.sin(t * Math.PI) * s.sag
        m.compose(p, new THREE.Quaternion(), new THREE.Vector3(1, 1.3, 1))
        ref.current!.setMatrixAt(i++, m)
      }
    }
    ref.current!.instanceMatrix.needsUpdate = true
  }, [strings])

  const color = useMemo(() => new THREE.Color('#ff3b2f').multiplyScalar(2.2), [])

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, PER_STRING * strings.length]}>
      <sphereGeometry args={[0.06, 10, 8]} />
      <meshBasicMaterial color={color} toneMapped={false} fog={false} />
    </instancedMesh>
  )
}
