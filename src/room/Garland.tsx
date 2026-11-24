import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { ROOM } from './dims'

const COUNT = 26

/**
 * Guirnalda de luces LED sobre el ventanal: un cable que cuelga en catenaria
 * y bombillas emisivas instanciadas (1 draw call).
 */
export function Garland() {
  const bulbs = useRef<THREE.InstancedMesh>(null)

  const curve = useMemo(() => {
    const z = ROOM.backZ + 0.06
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.7, 2.9, z),
      new THREE.Vector3(-1.4, 2.72, z),
      new THREE.Vector3(0, 2.86, z),
      new THREE.Vector3(1.4, 2.72, z),
      new THREE.Vector3(2.7, 2.9, z),
    ])
  }, [])

  const wire = useMemo(() => new THREE.TubeGeometry(curve, 64, 0.004, 4, false), [curve])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const colors = [palette.lampWarm, palette.neonPink, palette.lampWarm, palette.neonCyan]
    const c = new THREE.Color()
    for (let i = 0; i < COUNT; i++) {
      const p = curve.getPointAt((i + 0.5) / COUNT)
      m.makeTranslation(p.x, p.y - 0.025, p.z)
      bulbs.current!.setMatrixAt(i, m)
      bulbs.current!.setColorAt(i, c.set(colors[i % colors.length]).multiplyScalar(2.2))
    }
    bulbs.current!.instanceMatrix.needsUpdate = true
    if (bulbs.current!.instanceColor) bulbs.current!.instanceColor.needsUpdate = true
  }, [curve])

  return (
    <group>
      <mesh geometry={wire}>
        <meshBasicMaterial color={palette.nightDeep} />
      </mesh>
      <instancedMesh ref={bulbs} args={[undefined, undefined, COUNT]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  )
}
