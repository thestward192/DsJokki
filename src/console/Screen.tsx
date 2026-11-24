import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { POCKET } from './dims'
import { drawScreen, makeScreenCanvas, type ScreenFrame } from './textures'

/**
 * Una pantalla de la consola: marco oscuro + superficie emisiva.
 * Se dibuja mirando a +y local; quien la monta la orienta.
 * En la fase 4 el HTML de JOKKI OS se ancla a este mismo sitio.
 */
export function Screen({ which, frame }: { which: 'top' | 'bottom'; frame: ScreenFrame }) {
  const texture = useMemo(() => makeScreenCanvas(), [])
  useEffect(() => () => texture.dispose(), [texture])
  useEffect(() => drawScreen(texture, which, frame), [texture, which, frame])

  // El destello blanco empuja por encima de 1 para que el bloom lo recoja
  const color = useMemo(() => new THREE.Color(1, 1, 1).multiplyScalar(frame === 'flash' ? 2 : 1), [frame])
  const { w, h } = POCKET.screen

  return (
    <group>
      {/* Marco */}
      <mesh position={[0, 0.0004, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[w + 0.016, h + 0.016]} />
        <meshStandardMaterial color="#1b1f30" roughness={0.6} />
      </mesh>
      {/* Panel */}
      <mesh position={[0, 0.0008, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={texture} color={color} toneMapped={false} />
      </mesh>
    </group>
  )
}
