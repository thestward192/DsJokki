import { useRef } from 'react'
import gsap from 'gsap'
import * as THREE from 'three'
import { sfx } from '../../audio/sfx'
import { copy } from '../../data/copy'
import { palette } from '../../data/palette'
import { BlobShadow } from '../../scene/BlobShadow'
import { ToonMaterial } from '../../scene/ToonMaterial'
import { useAppStore } from '../../store/useAppStore'
import { HoverOutline, Interactive } from './Interactive'

const R = 0.035

/**
 * Cápsula de gashapon abierta con una figurita del gato mascota.
 * Clic → el gato da un saltito con giro (DESIGN §5.1).
 */
export function Gashapon() {
  const cat = useRef<THREE.Group>(null)
  const reducedMotion = useAppStore((s) => s.reducedMotion)

  const activate = () => {
    sfx.boing()
    const g = cat.current
    if (!g || reducedMotion) return
    gsap.killTweensOf([g.position, g.rotation])
    g.position.y = 0
    gsap.timeline()
      .to(g.position, { y: 0.07, duration: 0.18, ease: 'power2.out' })
      .to(g.rotation, { y: `+=${Math.PI * 2}`, duration: 0.36, ease: 'power1.inOut' }, 0)
      .to(g.position, { y: 0, duration: 0.18, ease: 'bounce.out' }, 0.18)
  }

  return (
    <Interactive label={copy.desk.gashapon} onActivate={activate} tooltipY={0.15}>
      <BlobShadow width={0.14} depth={0.1} opacity={0.4} />
      {/* Mitad inferior (base) con la figurita */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, R * 0.55, 0]} rotation-x={Math.PI}>
          <sphereGeometry args={[R, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <ToonMaterial color={palette.white} side={2} />
          <HoverOutline />
        </mesh>
        <group ref={cat} position={[0, 0, 0]}>
          <MiniCat />
        </group>
      </group>
      {/* Mitad superior transparente, tumbada al lado */}
      <mesh position={[0.065, R * 0.6, 0.01]} rotation={[0.2, 0, Math.PI / 2 + 0.3]}>
        <sphereGeometry args={[R, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={palette.neonPink} transparent opacity={0.55} roughness={0.15} side={2} />
        <HoverOutline />
      </mesh>
    </Interactive>
  )
}

/** Figurita del gato (versión mini del gato mascota). */
function MiniCat() {
  return (
    <group position={[0, R * 0.55, 0]} scale={0.55}>
      <mesh position={[0, 0.02, 0]}>
        <sphereGeometry args={[0.03, 12, 10]} />
        <ToonMaterial color={palette.white} />
      </mesh>
      <mesh position={[0, 0.058, 0.004]}>
        <sphereGeometry args={[0.026, 12, 10]} />
        <ToonMaterial color={palette.white} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.016, 0.083, 0]}>
          <coneGeometry args={[0.009, 0.016, 4]} />
          <ToonMaterial color={palette.orange} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.01, 0.062, 0.025]}>
          <sphereGeometry args={[0.0035, 6, 5]} />
          <meshBasicMaterial color={palette.nightDeep} />
        </mesh>
      ))}
    </group>
  )
}
