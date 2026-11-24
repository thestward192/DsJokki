import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useAppStore } from '../store/useAppStore'

const FROM = -22
const TO = 22
const CROSS_TIME = 32

/**
 * Avión lejano (DESIGN §5.3, guiño a "ir a Japón"): cruza el cielo de vez en
 * cuando con su luz roja parpadeante y un destello blanco. Solo luces: de
 * noche no se ve el fuselaje. Sin parpadeo con "reducir movimiento".
 */
export function Airplane({ z = -20, y = 5.2 }: { z?: number; y?: number }) {
  const reducedMotion = useAppStore((s) => s.reducedMotion)
  const ref = useRef<THREE.Group>(null)
  const red = useRef<THREE.MeshBasicMaterial>(null)
  const white = useRef<THREE.MeshBasicMaterial>(null)
  const state = useRef({ t: -8, wait: 0 })
  const redColor = useMemo(() => new THREE.Color('#ff3030').multiplyScalar(3), [])
  const whiteColor = useMemo(() => new THREE.Color('#ffffff').multiplyScalar(3), [])
  const off = useMemo(() => new THREE.Color(0, 0, 0), [])

  useFrame(({ clock }, delta) => {
    const s = state.current
    const g = ref.current
    if (!g) return
    if (s.wait > 0) {
      s.wait -= delta
      g.visible = false
      return
    }
    s.t += delta
    if (s.t < 0) {
      g.visible = false
      return
    }
    g.visible = true
    const k = s.t / CROSS_TIME
    g.position.set(FROM + (TO - FROM) * k, y + Math.sin(k * Math.PI) * 0.6, z)
    if (k >= 1) {
      s.t = 0
      s.wait = 40 + Math.random() * 30
    }
    const t = clock.elapsedTime
    red.current?.color.copy(reducedMotion || t % 1 < 0.5 ? redColor : off)
    white.current?.color.copy(!reducedMotion && t % 1.5 < 0.08 ? whiteColor : off)
  })

  return (
    <group ref={ref} visible={false}>
      <mesh>
        <sphereGeometry args={[0.05, 6, 6]} />
        <meshBasicMaterial ref={red} color={redColor} toneMapped={false} fog={false} />
      </mesh>
      <mesh position={[-0.18, 0, 0]}>
        <sphereGeometry args={[0.04, 6, 6]} />
        <meshBasicMaterial ref={white} color={off} toneMapped={false} fog={false} />
      </mesh>
    </group>
  )
}
