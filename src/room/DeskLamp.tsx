import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { isFocused, useConsoleStore } from '../store/useConsoleStore'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { Outlined } from '../scene/Outlined'
import { Segment } from '../scene/Segment'
import { ToonMaterial } from '../scene/ToonMaterial'
import { useQualityPreset } from '../store/useAppStore'
import { DESK } from './dims'

const BODY = '#e8642c' // naranja del disco: punto de color cálido en el lado izquierdo
const ELBOW: [number, number, number] = [-0.06, 0.4, 0.02]
const LAMP = 7.5
/** Con la consola abierta la lámpara (pegada a ella) quemaba la carcasa en blanco */
const LAMP_CONSOLE = 2.2

/**
 * Lámpara de escritorio articulada. Lleva su propia luz (la principal del
 * interior), así al cambiarla por un .glb la luz viaja con ella.
 */
export function DeskLamp({ position = [-0.95, DESK.topY, -0.4] as [number, number, number] }) {
  const { shadows } = useQualityPreset()
  const spot = useRef<THREE.SpotLight>(null)
  const target = useMemo(() => new THREE.Object3D(), [])

  // La luz apunta hacia el centro de la mesa
  useEffect(() => {
    target.position.set(0.85, -0.05, 0.35)
    if (spot.current) spot.current.target = target
  }, [target])

  // Bajar la lámpara con un fundido mientras la consola está abierta
  useFrame((_, delta) => {
    const l = spot.current
    if (!l) return
    const goal = isFocused(useConsoleStore.getState().state) ? LAMP_CONSOLE : LAMP
    l.intensity = THREE.MathUtils.damp(l.intensity, goal, 3, delta)
  })

  return (
    <group position={position}>
      {/* Base */}
      <mesh position={[0, 0.015, 0]} castShadow={shadows}>
        <cylinderGeometry args={[0.09, 0.1, 0.03, 20]} />
        <ToonMaterial color={BODY} />
        <Outlined />
      </mesh>
      {/* Brazos articulados: base → codo → pantalla */}
      <Segment from={[0, 0.03, 0]} to={ELBOW} color={palette.silverDark} />
      <Segment from={ELBOW} to={[0.27, 0.52, 0.09]} color={palette.silverDark} />
      <mesh position={ELBOW}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <ToonMaterial color={BODY} />
      </mesh>
      {/* Pantalla (cono abierto hacia abajo-derecha) */}
      <group position={[0.31, 0.47, 0.1]} rotation-z={0.7}>
        <mesh>
          <coneGeometry args={[0.09, 0.13, 20, 1, true]} />
          <ToonMaterial color={BODY} side={THREE.DoubleSide} />
          <Outlined />
        </mesh>
        {/* Bombilla: emisiva para que el bloom la haga brillar */}
        <mesh position={[0, -0.04, 0]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshBasicMaterial color={new THREE.Color(palette.lampWarm).multiplyScalar(3)} toneMapped={false} />
        </mesh>
      </group>

      <spotLight
        ref={spot}
        position={[0.31, 0.43, 0.1]}
        color={palette.lampWarm}
        // distance 1.45: llega a toda la mesa (hasta el peluche) pero no al suelo (sin sombras, la luz
        // atravesaba el tablero y se colaba por debajo de la mesa)
        intensity={LAMP}
        distance={1.45}
        angle={0.85}
        penumbra={0.75}
        decay={1.5}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <primitive object={target} />
    </group>
  )
}
