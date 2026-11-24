import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { palette } from '../data/palette'
import { useQualityPreset } from '../store/useAppStore'

/**
 * Regla de luz (DESIGN §3.2): habitación fría, luces interiores cálidas.
 * - Ambiente/hemisferio azul: la noche que entra por el ventanal.
 * - Lámpara de escritorio: luz principal cálida sobre la mesa.
 * - Contraluz frío desde la ventana para recortar siluetas.
 */
export function Lights() {
  const { shadows } = useQualityPreset()
  const lamp = useRef<THREE.SpotLight>(null)
  const lampTarget = useRef<THREE.Object3D>(null)

  useEffect(() => {
    if (lamp.current && lampTarget.current) lamp.current.target = lampTarget.current
  }, [])

  return (
    <>
      <hemisphereLight args={[palette.tokyoBlue, palette.nightDeep, 0.9]} />
      <ambientLight color={palette.midnight} intensity={0.6} />

      {/* Contraluz frío de la ciudad, entrando por el ventanal */}
      <directionalLight position={[0.5, 2.5, -4]} color={palette.skyLight} intensity={0.8} />

      {/* Lámpara de escritorio (a la izquierda de la mesa) */}
      <spotLight
        ref={lamp}
        position={[-0.9, 1.75, -0.2]}
        color={palette.lampWarm}
        intensity={6}
        distance={4}
        angle={0.75}
        penumbra={0.7}
        decay={1.6}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <object3D ref={lampTarget} position={[-0.2, 0.75, 0]} />

      {/* Relleno cálido muy suave para que la mesa no quede negra en calidad baja */}
      <pointLight position={[0, 1.3, 0.8]} color={palette.orange} intensity={0.6} distance={2.5} decay={2} />
    </>
  )
}
